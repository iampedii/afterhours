import { View, div, svg, image } from "gpui-kit";
import { Equaliser } from "./eq.js";
import { dancers, restKey, DANCER_WIDTH, reserve } from "./dancer.js";
import { h_flex, ScrollHandle } from "gpui-base";
import { spaces, panes, run, openOverlay, theme, window, shared, layout, settings } from "herdr";


function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

// Same as the agents mod: drops a status glyph, keeps a leading bracket or quote.
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();

// A tab Herdr named (unnamed, or after its program) follows its agent's live
// title, as the agents list does; a name the person gave stays.
function label(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  // clean() would strip a path's leading ~ or /: test the title with only its status glyph gone.
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

export default class Tabs extends View {
  init(_props, cx) {
    this.eq = new Equaliser();   // the bar's backdrop: moves with system audio (eq.js)
    this.eq.start(cx);
    // With no music nothing else redraws the bar: the dancer's break (dancer.js) asks for a redraw
    // only when something in it changes, and not at all once it has dozed off.
    this.resting = "";
    cx.timer.every(100, (cx) => {
      const key = restKey(this.eq);
      if (key !== this.resting) { this.resting = key; cx.notify(); }
    });
    this.barW = 0;
    this.barH = 0;
    this.buttonsW = 0;
    this.pressed = null;
    this.widths = {};
    this.scroll = ScrollHandle.new();
    try { this.panels = JSON.parse(localStorage.getItem("panels") ?? "{}"); } catch { this.panels = {}; }
    if (!this.panels || typeof this.panels !== "object" || Array.isArray(this.panels)) this.panels = {};
    this.swipe = { acc: 0, steps: 0, at: 0, last: 0 };
  }

  // One tab per wheel notch. A touchpad or smooth-scrolling mouse sends many
  // small events per gesture: a short swipe or one smoothed notch (about
  // 25 px) switches one tab, a longer swipe keeps going a tab per 60 px, at
  // most one every 100 ms so each shows.
  wheel(e) {
    if (e.delta_lines) {
      if (e.delta_lines.y) run(e.delta_lines.y > 0 ? "tab.prev" : "tab.next");
      return;
    }
    const s = this.swipe, now = Date.now();
    // Phases often arrive only as moves (a macOS touchpad included): a pause
    // or a turn starts a new gesture.
    if (e.touch_phase === "started" || now - s.at > 250 || e.delta.y * s.acc < 0) Object.assign(s, { acc: 0, steps: 0 });
    s.at = now;
    s.acc += e.delta.y;
    const need = s.steps ? 60 : 20;
    if (Math.abs(s.acc) < need || now - s.last < 100) return;
    s.acc -= Math.sign(s.acc) * need;
    s.steps++;
    s.last = now;
    run(e.delta.y > 0 ? "tab.prev" : "tab.next");
  }

  // The side panel is remembered per space: switching shows that space's choice
  // (closed if it never had one), and opening or closing it records it.
  syncPanel(space, panel, body, enabled) {
    if (!space || !panel) return;
    const now = panel.hidden ? null : body?.active ?? null;
    if (space.id !== this.space) {
      const first = this.space === undefined;
      this.space = space.id; this.pending = null;
      if (!(first && !(space.id in this.panels))) {
        const stored = this.panels[space.id] ?? null, want = enabled.includes(stored) ? stored : null;
        if (want !== now) {
          this.pending = { want, until: Date.now() + 1000 };
          if (want) { run("layout.select", { stack: "panel-body", child: want }); run("layout.show", { id: "panel" }); }
          else run("layout.hide", { id: "panel" });
          return;
        }
      }
    }
    // Until the restore lands (or something else won), the old state isn't a choice.
    if (this.pending) {
      if (this.pending.want !== now && Date.now() < this.pending.until) return;
      this.pending = null;
    }
    if (this.panels[space.id] === now) return;
    this.panels[space.id] = now;
    localStorage.setItem("panels", JSON.stringify(this.panels));
  }

  render() {
    const t = theme();
    const space = spaces().find(p => p.active);
    const shown = space?.tabs ?? [];
    const active = shown.findIndex(tab => tab.active);
    const selected = shown[active]?.id;
    if (selected !== this.selected || active !== this.selectedIndex) {
      this.selected = selected;
      this.selectedIndex = active;
      if (active >= 0) this.scroll.scroll_to_item(active);
    }
    const stop = (_e, cx) => cx.stop_propagation();
    const button = (id, label, action) => div().id(id).size(28).flex_none().flex().items_center().justify_center().rounded(14).text_size(15).text_color(t.muted).hover(s => s.bg(t.hover).text_color(t.foreground))
      .on_mouse_down("left", stop).on_click(action).child(label);
    const item = (c, i) => {
      const lead = panes().find(p => p.tab === c.id && p.program?.agent) ?? panes().find(p => p.tab === c.id);
      const program = lead?.program;
      const name = label(c, lead);
      // BeUI morphing-tabs: tabs sit on the rail; the active one's surface (drawn by the rail) glides under it
      // and flows into the pane below. Others are bare labels with a soft hover.
      return h_flex().id(`tab-${c.id}`).h(36).px(14).gap(8).rounded(12).items_center().flex_none().text_size(13.5).font_weight(500)
        // Widths place the gliding pill; a rename or status dot on this or an earlier tab can push the active one out.
        .on_size_change((size, cx) => {
          if (this.widths[c.id] !== size.width) { this.widths[c.id] = size.width; cx.notify(); }
          if (i <= active) this.scroll.scroll_to_item(active);
        })
        .text_color(c.active ? t.foreground : t.muted)
        .when(!c.active, el => el.mb(4).h(32).hover(s => s.bg("#ffffff0f").text_color(t.foreground)))
        .on_mouse_down("left", (e, cx) => { cx.stop_propagation(); this.pressed = i; if (e.click_count === 2) run("tab.rename", { id: c.id }); })
        .on_mouse_up("left", () => {
          const from = this.pressed; this.pressed = null;
          if (from !== null && from !== i) run("tab.move", { id: shown[from].id, index: space.tabs.findIndex(x => x.id === c.id) + 1 });
          else run("tab.select", { id: c.id });
        })
        .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: space.id } } }); })
        .when(Boolean(program?.icon), el => el.child(program.tint ? svg(program.icon).size(14).text_color(t.muted) : image(program.icon).size(14)))
        .child(div().max_w(170).truncate().child(c.zoomed ? `${name} Z` : name))
        .when(c.status === "blocked" || c.status === "done", el => el.child(div().size(6).rounded(3).bg(t[c.status]).when(c.status === "blocked", d => d.loop("opacity", { from: 0.35, to: 1, period: 1400 }))))
        .when(c.active, el => el.child(div().id(`close-${c.id}`).text_color(t.dim).on_mouse_down("left", stop).on_click((_e, cx) => { cx.stop_propagation(); run("tab.close", { id: c.id }); }).size(22).rounded(11).flex().items_center().justify_center().hover(s => s.bg("#ffffff14").text_color(t.foreground)).child(svg("mods/pane/close.svg").size(12))));
    };
    const root = layout(), sidebar = find(root, "sidebar"), w = window();
    // Old saved rails and a dragged-narrow sidebar can be smaller than the window buttons.
    const lightsPadding = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen && root?.traffic_lights
      ? Math.max(10, (root.traffic_lights[0] + 64) / settings().zoom - (sidebar?.hidden ? 0 : sidebar?.size?.px ?? 0))
      : 10;
    const panel = find(root, "panel"), body = find(root, "panel-body");
    const enabled = shared("workspace.panels") ?? ["files", "changes"];
    this.syncPanel(space, panel, body, enabled);
    const panelButton = (id, label, icon) => {
      const on = panel && !panel.hidden && body?.active === id;
      return h_flex().id(`panel-${id}`).h(28).px(10).gap(6).flex_none().items_center().rounded(8)
        .text_size(13).font_weight(500).border(1).border_color(on ? t.input : "#00000000").when(on, el => el.bg(t.selected)).text_color(on ? t.foreground : t.muted)
        .hover(s => s.bg(t.hover)).on_mouse_down("left", stop)
        .on_click(() => {
          if (on) run("layout.hide", { id: "panel" });
          else { run("layout.select", { stack: "panel-body", child: id }); run("layout.show", { id: "panel" }); }
        }).child(svg(icon).size(14)).child(label);
    };
    // Where the active tab sits on the rail: 30 px in, past the pane's rounded corner (room for its left curve), 4 px between tabs.
    const IN = 30, GAP = 4, R = 12, RING = 6;
    let pillX = IN, known = active >= 0 && this.widths[shown[active]?.id] > 0;
    for (let j = 0; j < active; j++) { const wj = this.widths[shown[j].id]; if (!wj) known = false; pillX += (wj ?? 0) + GAP; }
    const pillW = known ? this.widths[shown[active].id] : 0;
    const tabsEnd = IN + shown.reduce((sum, tab) => sum + (this.widths[tab.id] ?? 0) + GAP, 0);
    const surface = t.background;
    // Where the scenery — the equaliser and the dancers — ends: the left edge of the buttons. The row
    // is a known sum — the bar's padding, the traffic lights on macOS, the tabs, their gaps, then the
    // buttons — and the buttons are measured once per draw (their width changes when a window button
    // comes or goes). Everything from the + on is the buttons' row, so `buttonsW` is its width and
    // with the last gap, 6 px, it gives their left edge. The scenery stops 11 px short of it, so a
    // figure never shares a label's row; in a bar narrow enough for the tabs to reach there, the
    // scenery stops at the tabs instead and is simply not drawn, as it was.
    const buttonsRoom = (this.buttonsW ?? 0) + 6 + 11;
    const endsAt = this.barW - lightsPadding - 10 - buttonsRoom;      // the right edge of the tabs
    const right = Math.round(Math.min(endsAt, this.barW - reserve(this.barW)));
    // A concave corner where the surface meets the pane: a square of surface with a rail-colored circle
    // over its outer corner, so the edge curves out like morphing-tabs' liquid path.
    const curve = (side) => div().absolute().bottom(0).size(R).overflow_hidden()
      .when(side === "left", el => el.left(-R)).when(side === "right", el => el.right(-R))
      // Only the corner itself is painted: a thick surface-colored ring whose hole is the curve.
      // Nothing bar-colored is drawn, so the equaliser's dots show right up to the tab's edge.
      .child(div().absolute().size(2 * (R + RING)).rounded(R + RING).border(RING).border_color(surface)
        .top(-R - RING).when(side === "left", el => el.left(-R - RING)).when(side === "right", el => el.left(-RING)));
    return h_flex().size_full().min_w(0).px(10).pl(lightsPadding).gap(6).items_center().relative()
      .on_size_change((size, cx) => {
        if (Math.abs(size.width - this.barW) > 1 || Math.abs(size.height - this.barH) > 1) { this.barW = size.width; this.barH = size.height; cx.notify(); }
      })
      // The equaliser spans the whole bar behind the tabs, up to the dancer, who stands just left of
      // the buttons on the right. Its friends stand over the skyline's faint right end. None is drawn
      // where the tabs reach, and none under the buttons: the scenery layer ends where they begin, so
      // a narrow or zoomed bar never puts a figure across a label.
      .child(div().absolute().left(0).top(0).bottom(0).right(buttonsRoom).overflow_hidden()
        .children(this.eq.render(lightsPadding + 8, right - DANCER_WIDTH, this.barH, t.canvas, lightsPadding + tabsEnd)))
      .child(div().absolute().left(0).top(0).bottom(0).right(buttonsRoom).overflow_hidden()
        .children(this.barH > 0 ? dancers(this.eq, right, lightsPadding + tabsEnd + 40, this.barH, t.canvas) : []))
      .on_mouse_up("left", () => { this.pressed = null; })
      .on_scroll_wheel(e => this.wheel(e))
      .child(h_flex().flex_1().min_w(0).h_full().items_end().ml(-2)
        .child(h_flex().id("tab-scroll").relative().flex_1().min_w(0).h_full().pl(IN).gap(GAP).items_end()
          .overflow_x_scrollbar().track_scroll(this.scroll)
          .on_size_change((_size, cx) => { if (active >= 0) { this.scroll.scroll_to_item(active); cx.notify(); } })
          // The active surface: rounded on top, flush with the pane below, curving out at both feet.
          .child(div().absolute().bottom(0).h(40).left(pillX).w(pillW).rounded_t(14).bg(surface)
            .opacity(known ? 1 : 0)
            .spring("left", { response: 340, damping: 0.8 }).spring("width", { response: 340, damping: 0.8 })
            .child(curve("left")).child(curve("right")))
          .children(shown.map(item))))
      // The buttons, from the + on: one row, measured so the scenery knows where they begin.
      .child(h_flex().id("bar-buttons").flex_none().h_full().gap(6).items_center()
        .on_size_change((size, cx) => {
          if (Math.abs(size.width - this.buttonsW) > 1) { this.buttonsW = size.width; cx.notify(); }
        })
        .child(button("tab-new", "+", () => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })))
        .when(enabled.includes("files"), el => el.child(panelButton("files", "Files", "mods/files/file.svg")))
        .when(enabled.includes("changes"), el => el.child(panelButton("changes", "Changes", "mods/changes/changes.svg")))
        .when(w?.buttons, el => el.child(button("minimize", w.platform === "windows" ? svg("mods/afterhours-tabs/win-min.svg").size(16) : "−", () => run("window.minimize")))
          .child(button("maximize", w.platform === "windows" ? svg(`mods/afterhours-tabs/${w.maximized ? "win-restore" : "win-max"}.svg`).size(16) : "□", () => run("window.maximize")))
          .child(button("close-window", w.platform === "windows" ? svg("mods/afterhours-tabs/win-close.svg").size(16) : svg("mods/pane/close.svg").size(13), () => run("window.close")))));
  }
}
