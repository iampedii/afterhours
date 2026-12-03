// Windows counterpart to main.swift. Captures the default render device via
// WASAPI loopback and emits 65 frequency/loudness values for the tab-bar mod.
// Samples are analysed in memory and are never recorded or stored.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

internal static class AfterhoursEq
{
    const int Bands = 32, FftSize = 2048, Hop = 1024;
    const float Pi = 3.14159265358979323846f;
    static readonly Guid DeviceEnumeratorId = new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E");
    static readonly Guid AudioClientId = new Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2");
    static readonly Guid CaptureClientId = new Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317");
    static readonly Guid FloatSubformat = new Guid("00000003-0000-0010-8000-00AA00389B71");
    static readonly Guid PcmSubformat = new Guid("00000001-0000-0010-8000-00AA00389B71");

    [DllImport("ole32.dll", PreserveSig = true)]
    static extern int CoCreateInstance(ref Guid clsid, IntPtr outer, uint context, ref Guid iid, out IMMDeviceEnumerator result);
    [DllImport("ole32.dll")] static extern int CoInitializeEx(IntPtr reserved, uint flags);
    [DllImport("ole32.dll")] static extern void CoUninitialize();
    [DllImport("ole32.dll")] static extern void CoTaskMemFree(IntPtr memory);

    [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IMMDeviceEnumerator
    {
        [PreserveSig] int EnumAudioEndpoints(int flow, uint stateMask, out IntPtr devices);
        [PreserveSig] int GetDefaultAudioEndpoint(int flow, int role, out IMMDevice device);
        [PreserveSig] int GetDevice([MarshalAs(UnmanagedType.LPWStr)] string id, out IMMDevice device);
        [PreserveSig] int RegisterEndpointNotificationCallback(IntPtr client);
        [PreserveSig] int UnregisterEndpointNotificationCallback(IntPtr client);
    }

    [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IMMDevice
    {
        [PreserveSig] int Activate(ref Guid iid, uint context, IntPtr parameters, [MarshalAs(UnmanagedType.Interface)] out IAudioClient client);
        [PreserveSig] int OpenPropertyStore(uint access, out IntPtr properties);
        [PreserveSig] int GetId(out IntPtr id);
        [PreserveSig] int GetState(out uint state);
    }

    [ComImport, Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioClient
    {
        [PreserveSig] int Initialize(int shareMode, uint streamFlags, long bufferDuration, long periodicity, IntPtr format, IntPtr sessionGuid);
        [PreserveSig] int GetBufferSize(out uint frames);
        [PreserveSig] int GetStreamLatency(out long latency);
        [PreserveSig] int GetCurrentPadding(out uint padding);
        [PreserveSig] int IsFormatSupported(int shareMode, IntPtr format, out IntPtr closest);
        [PreserveSig] int GetMixFormat(out IntPtr format);
        [PreserveSig] int GetDevicePeriod(out long defaultPeriod, out long minimumPeriod);
        [PreserveSig] int Start();
        [PreserveSig] int Stop();
        [PreserveSig] int Reset();
        [PreserveSig] int SetEventHandle(IntPtr handle);
        [PreserveSig] int GetService(ref Guid iid, [MarshalAs(UnmanagedType.Interface)] out IAudioCaptureClient service);
    }

    [ComImport, Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    interface IAudioCaptureClient
    {
        [PreserveSig] int GetBuffer(out IntPtr data, out uint frames, out uint flags, IntPtr devicePosition, IntPtr qpcPosition);
        [PreserveSig] int ReleaseBuffer(uint frames);
        [PreserveSig] int GetNextPacketSize(out uint frames);
    }

    [StructLayout(LayoutKind.Sequential, Pack = 2)]
    struct WaveFormat
    {
        public ushort FormatTag, Channels;
        public uint SamplesPerSecond, AverageBytesPerSecond;
        public ushort BlockAlign, BitsPerSample, ExtraSize;
    }

    static string LevelsPath(string[] args)
    {
        for (int i = 0; i + 1 < args.Length; i++) if (args[i] == "--levels") return args[i + 1];
        return Path.Combine(Path.GetTempPath(), "afterhours-eq.levels");
    }

    static bool HerdrRunning()
    {
        try
        {
            foreach (Process p in Process.GetProcesses())
            {
                try { string n = p.ProcessName; if (String.Equals(n, "herdr-app", StringComparison.OrdinalIgnoreCase) || String.Equals(n, "Herdr", StringComparison.OrdinalIgnoreCase)) return true; }
                finally { p.Dispose(); }
            }
        }
        catch { return true; }
        return false;
    }

    static void WriteLevels(string path, int[] levels)
    {
        string tmp = path + ".tmp";
        try
        {
            using (var writer = new StreamWriter(tmp, false, new System.Text.UTF8Encoding(false)))
                writer.WriteLine(String.Join(" ", levels));
            if (File.Exists(path)) File.Replace(tmp, path, null);
            else File.Move(tmp, path);
        }
        catch { try { if (File.Exists(tmp)) File.Delete(tmp); } catch { } }
    }

    sealed class Analyser
    {
        readonly List<float> left = new List<float>(), right = new List<float>();
        readonly float[] window = new float[FftSize], smooth = new float[Bands * 2];
        readonly int[] edges = new int[Bands + 1];
        float peak = -30, loud;
        bool wasSilent = true;
        long lastWrite;
        readonly string path;
        public Analyser(float sampleRate, string outputPath)
        {
            path = outputPath;
            for (int i = 0; i < FftSize; i++) window[i] = 0.5f - 0.5f * (float)Math.Cos(2 * Pi * i / (FftSize - 1));
            for (int i = 0; i <= Bands; i++) edges[i] = (int)(45 * Math.Pow(15000.0 / 45, (double)i / Bands) * FftSize / sampleRate);
        }

        static float[] Spectrum(List<float> input, float[] win, int[] bandEdges)
        {
            float[] re = new float[FftSize], im = new float[FftSize];
            for (int i = 0; i < FftSize; i++) re[i] = input[i] * win[i];
            for (int i = 1, j = 0; i < FftSize; i++)
            {
                int bit = FftSize >> 1;
                for (; (j & bit) != 0; bit >>= 1) j ^= bit;
                j ^= bit;
                if (i < j) { float t = re[i]; re[i] = re[j]; re[j] = t; }
            }
            for (int len = 2; len <= FftSize; len <<= 1)
            {
                float angle = -2 * Pi / len, wr0 = (float)Math.Cos(angle), wi0 = (float)Math.Sin(angle);
                for (int start = 0; start < FftSize; start += len)
                {
                    float wr = 1, wi = 0;
                    for (int i = 0; i < len / 2; i++)
                    {
                        int a = start + i, b = a + len / 2;
                        float tr = wr * re[b] - wi * im[b], ti = wr * im[b] + wi * re[b];
                        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
                        float next = wr * wr0 - wi * wi0; wi = wr * wi0 + wi * wr0; wr = next;
                    }
                }
            }
            float[] db = new float[Bands];
            for (int b = 0; b < Bands; b++)
            {
                int from = Math.Max(1, bandEdges[b]), to = Math.Max(from + 1, bandEdges[b + 1]);
                float magnitude = 0;
                for (int k = from; k < Math.Min(to, FftSize / 2); k++) magnitude = Math.Max(magnitude, (float)Math.Sqrt(re[k] * re[k] + im[k] * im[k]));
                float tilt = 3 * (float)(Math.Log((double)(b + 1) / 4 + 1, 2));
                db[b] = 20 * (float)Math.Log10(Math.Max(magnitude / (FftSize / 2f), 1e-7f)) + tilt;
            }
            return db;
        }

        public void Push(float[] l, float[] r)
        {
            left.AddRange(l); right.AddRange(r);
            while (left.Count >= FftSize && right.Count >= FftSize)
            {
                Frame(); left.RemoveRange(0, Hop); right.RemoveRange(0, Hop);
            }
        }

        void Frame()
        {
            float[] l = Spectrum(left, window, edges), r = Spectrum(right, window, edges), db = new float[Bands * 2];
            Array.Copy(l, 0, db, 0, Bands); Array.Copy(r, 0, db, Bands, Bands);
            float loudest = -120;
            for (int i = 0; i < db.Length; i++) loudest = Math.Max(loudest, db[i]);
            peak = Math.Max(loudest, peak - 0.15f);
            bool quiet = loudest < -72;
            double rmsL = 0, rmsR = 0;
            for (int i = 0; i < FftSize; i++) { rmsL += left[i] * left[i]; rmsR += right[i] * right[i]; }
            double rms = (Math.Sqrt(rmsL / FftSize) + Math.Sqrt(rmsR / FftSize)) / 2;
            float level = Math.Max(0, Math.Min(1, (20 * (float)Math.Log10(Math.Max(rms, 1e-7)) + 55) / 47));
            loud = quiet ? loud * 0.8f : loud * 0.8f + level * 0.2f;
            int[] next = new int[Bands * 2 + 1]; bool allZero = true;
            for (int i = 0; i < Bands * 2; i++)
            {
                float target = quiet ? 0 : Math.Max(0, Math.Min(1, (db[i] - (peak - 42)) / 42));
                smooth[i] = target > smooth[i] ? target : smooth[i] * 0.72f + target * 0.28f;
                next[i] = (int)Math.Round(smooth[i] * 100);
                if (next[i] != 0) allZero = false;
            }
            next[Bands * 2] = allZero ? 0 : (int)Math.Round(loud * 100);
            long now = Stopwatch.GetTimestamp();
            if ((allZero && wasSilent) || (!allZero && now - lastWrite < Stopwatch.Frequency * 0.045)) return;
            wasSilent = allZero; lastWrite = now;
            WriteLevels(path, next);
        }
    }

    static unsafe float ReadSample(IntPtr data, int sampleIndex, int bits, bool floating)
    {
        byte* bytes = (byte*)data.ToPointer();
        if (floating) return ((float*)bytes)[sampleIndex];
        if (bits == 16) return ((short*)bytes)[sampleIndex] / 32768f;
        if (bits == 24)
        {
            int offset = sampleIndex * 3;
            int value = bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
            if ((value & 0x800000) != 0) value |= unchecked((int)0xff000000);
            return value / 8388608f;
        }
        return ((int*)bytes)[sampleIndex] / 2147483648f;
    }

    static int SelfTest()
    {
        string path = Path.Combine(Path.GetTempPath(), "afterhours-eq-self-test-" + Guid.NewGuid().ToString("N") + ".levels");
        try
        {
            var analyser = new Analyser(48000, path);
            var signal = new float[8192];
            for (int i = 0; i < signal.Length; i++) signal[i] = 0.2f * (float)Math.Sin(2 * Pi * 440 * i / 48000);
            analyser.Push(signal, signal);
            string[] values = File.ReadAllText(path).Trim().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            if (values.Length != Bands * 2 + 1) return 1;
            for (int i = 0; i < Bands * 2; i++) if (Int32.Parse(values[i]) > 0) return 0;
            return 1;
        }
        finally { try { File.Delete(path); } catch { } try { File.Delete(path + ".tmp"); } catch { } }
    }

    static int Main(string[] args)
    {
        if (Array.IndexOf(args, "--self-test") >= 0) return SelfTest();
        string path = LevelsPath(args);
        FileStream instance;
        try { instance = new FileStream(path + ".lock", FileMode.OpenOrCreate, FileAccess.ReadWrite, FileShare.None); }
        catch (IOException) { return 0; }
        using (instance)
        {
            WriteLevels(path, new int[Bands * 2 + 1]);
            if (CoInitializeEx(IntPtr.Zero, 0) < 0) return 1;
            IMMDeviceEnumerator enumerator = null; IMMDevice device = null; IAudioClient client = null; IAudioCaptureClient capture = null;
            IntPtr formatPtr = IntPtr.Zero;
            try
            {
                Guid clsid = DeviceEnumeratorId, iid = new Guid("A95664D2-9614-4F35-A746-DE8DB63617E6");
                if (CoCreateInstance(ref clsid, IntPtr.Zero, 23, ref iid, out enumerator) < 0) return 1;
                if (enumerator.GetDefaultAudioEndpoint(0, 0, out device) < 0) return 1;
                iid = AudioClientId;
                if (device.Activate(ref iid, 23, IntPtr.Zero, out client) < 0) return 1;
                if (client.GetMixFormat(out formatPtr) < 0) return 1;
                WaveFormat format = (WaveFormat)Marshal.PtrToStructure(formatPtr, typeof(WaveFormat));
                bool extensible = format.FormatTag == 0xfffe;
                Guid subformat = extensible ? (Guid)Marshal.PtrToStructure(IntPtr.Add(formatPtr, 24), typeof(Guid)) : Guid.Empty;
                bool floating = format.FormatTag == 3 || (extensible && subformat == FloatSubformat);
                bool pcm = format.FormatTag == 1 || (extensible && subformat == PcmSubformat);
                if ((!floating && !pcm) || format.Channels == 0 || format.SamplesPerSecond == 0) return 1;
                if (client.Initialize(0, 0x20000, 1000000, 0, formatPtr, IntPtr.Zero) < 0) return 1;
                iid = CaptureClientId;
                if (client.GetService(ref iid, out capture) < 0 || client.Start() < 0) return 1;
                var analyser = new Analyser(format.SamplesPerSecond, path);
                var left = new float[8192]; var right = new float[8192];
                int processCheckAt = Environment.TickCount; bool herdr = HerdrRunning();
                int herdrStoppedAt = herdr ? 0 : processCheckAt;
                while (herdr || unchecked(Environment.TickCount - herdrStoppedAt) < 60000)
                {
                    int now = Environment.TickCount;
                    if (unchecked(now - processCheckAt) >= 1000)
                    {
                        herdr = HerdrRunning(); processCheckAt = now;
                        if (herdr) herdrStoppedAt = 0;
                        else if (herdrStoppedAt == 0) herdrStoppedAt = now;
                    }
                    uint packetFrames;
                    if (capture.GetNextPacketSize(out packetFrames) < 0 || packetFrames == 0)
                    {
                        Thread.Sleep(5); continue;
                    }
                    IntPtr data; uint count, flags;
                    if (capture.GetBuffer(out data, out count, out flags, IntPtr.Zero, IntPtr.Zero) < 0) { Thread.Sleep(5); continue; }
                    if (count > left.Length) { left = new float[count]; right = new float[count]; }
                    for (int i = 0; i < count; i++)
                    {
                        if ((flags & 2) != 0) { left[i] = right[i] = 0; continue; }
                        left[i] = ReadSample(data, i * format.Channels, format.BitsPerSample, floating);
                        right[i] = format.Channels > 1 ? ReadSample(data, i * format.Channels + 1, format.BitsPerSample, floating) : left[i];
                    }
                    capture.ReleaseBuffer(count);
                    var l = new float[count]; var r = new float[count]; Array.Copy(left, l, count); Array.Copy(right, r, count);
                    analyser.Push(l, r);
                }
                client.Stop();
                return 0;
            }
            finally
            {
                if (formatPtr != IntPtr.Zero) CoTaskMemFree(formatPtr);
                if (capture != null) Marshal.ReleaseComObject(capture);
                if (client != null) Marshal.ReleaseComObject(client);
                if (device != null) Marshal.ReleaseComObject(device);
                if (enumerator != null) Marshal.ReleaseComObject(enumerator);
                CoUninitialize();
            }
        }
    }
}
