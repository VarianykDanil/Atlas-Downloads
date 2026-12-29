// Browser-only tour. All examples live in memory and are reset on unmount.
// The snippets below are display text. There is no interpreter or shell.
const examples = {
  "main.swift": [
    "struct Peak {", "  let elevation: Int", "  var tall: Bool { elevation > 4000 }", "}",
    "let peaks = [", "  Peak(elevation: 4478),", "  Peak(elevation: 4806),",
    "  Peak(elevation: 3967)", "].sorted {", "  $0.elevation > $1.elevation", "}"
  ].join("\n"),
  "README.md": "# Summit\n\nThree Alpine peaks, sorted by elevation.\nRun with swift run.",
  "Package.swift": 'import PackageDescription\n\nlet package = Package(\n  name: "Summit"\n)'
}
const main = examples["main.swift"]
const fileNames = Object.keys(examples)

function make(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}
const symbols = {
  folder: "M3 7V5a1 1 0 0 1 1-1h6l3 3h7a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm1 3h16",
  file: "M5 20V3h9l5 5v13H5ZM14 3v5h5M8 13h8m-8 4h5",
  terminal: "M4 5h16v14H4ZM7 9l3 3-3 3m6 0h4",
  branch: "M6 4v12m12-7c0 5-12 2-12 7M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0ZM15 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z",
  browser: "M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0ZM2 12h20M12 2q10 10 0 20-10-10 0-20Z",
  panels: "M3 4h18v16H3ZM3 9h18M12 9v11",
  cursor: "m4 3 5 17 3-7 7-3ZM13 14l6 6"
}
function glyph(label, type) {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  const path = document.createElementNS(icon.namespaceURI, "path")
  path.setAttribute("d", symbols[type])
  icon.append(path)
  icon.setAttribute("viewBox","0 0 24 24")
  icon.setAttribute("aria-hidden","true")
  icon.setAttribute("class","ed-glyph")
  label.prepend(icon)
  return label
}
function button(text, action, style = "") {
  const node = make("button", style, text)
  node.type = "button"
  node.addEventListener("click", action)
  return node
}
function demo(id, name, description, build) {
  return { id, name, description, mount(host) {
    const root = make("div", "ed-root")
    host.replaceChildren(root)
    return build(root, sel => root.querySelector(sel))
  }}
}
function selectable(parent, labels, select, value = labels[0]) {
  const buttons = labels.map((label, i) => button(label, () => {
    pick(i)
    select(label, i)
  }))
  function pick(index) {
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(index === i)))
  }
  parent.replaceChildren(...buttons)
  pick(labels.indexOf(value))
  return pick
}
// A tiny highlighter for the sample snippets. Never treat edits as markup.
function code(parent, content, highlight = "", startLine = 1) {
  const lines = content.split("\n")
  const body = document.createDocumentFragment()
  lines.forEach((value, i) => {
    const line = make("div", "ed-line")
    line.dataset.line = String(startLine + i)
    const pieces = highlight ? value.split(highlight) : [value]
    pieces.forEach((piece, p) => {
      if (p) line.append(make("mark", "", highlight))
      const tokens = piece.split(/(".*?"|\/\/.*|\b(?:let|var|func|struct|return|import|int|const|Int|Bool|String|Peak|[0-9]+)\b)/g)
      tokens.forEach((token, j) => {
        if (!(j % 2)) line.append(token)
        else line.append(make("span", token.startsWith("//") ? "ed-dim" :
          token.startsWith('"') ? "ed-mint" : /^\d/.test(token) ? "ed-gold" :
          /^[A-Z]/.test(token) ? "ed-blue" : "ed-lilac", token))
      })
    })
    body.append(line)
  })
  parent.replaceChildren(body)
}

const home = demo("01", "Project home",
  "Choose a backdrop, pin Summit, then open a file. Atlas keeps recent projects and your pinned folders close at hand.",
  (root, $) => {
    root.innerHTML = '<div class="ed-wall ed-home"><div class="ed-home-card"></div></div><div class="ed-row"><span class="ed-dim">Wallpaper</span><div class="ed-row ed-choices"></div></div>'
    const card = $(".ed-home-card")
    let pinned = false
    function showHome() {
      const row = make("div", "ed-row")
      const name = make("div", "ed-grow")
      name.append(glyph(make("strong", "", "Summit"),"folder"), make("div", "ed-dim", "Swift project"))
      row.append(name, button(pinned ? "Unpin" : "Pin", () => {
        pinned = !pinned
        showHome()
        card.querySelector("button").focus()
      }), button("Open", () => showFile(0), "primary"))
      card.replaceChildren(make("div", "ed-caption", pinned ? "Pinned" : "Recent projects"), row)
    }
    function showFile(i) {
      const row = make("div", "ed-row")
      const files = make("div", "ed-row")
      row.append(button("‹ Home", showHome), files)
      const editor = make("div", "ed-code")
      function display(_, index) {
        code(editor, examples[fileNames[index]].split("\n").slice(0, 4).join("\n"))
      }
      selectable(files, ["main.swift", "README.md"], display)
      display(null, i)
      card.replaceChildren(row, editor)
    }
    showHome()
    selectable($(".ed-choices"), ["Silk", "Bloom", "Aurora"], name => $(".ed-home").dataset.wall = name)
  })

function pane(name, snippet) {
  const box = make("div", "ed-panel ed-pane")
  const header = make("strong", "ed-pane-title", name)
  const body = make("div", "ed-code")
  code(body, snippet)
  box.append(glyph(header,name === "Terminal" ? "terminal" : "file"), body)
  return box
}
const layout = demo("02", "Workspace layouts",
  "Switch between columns and rows, drag the divider, or swap the panes. Save an arrangement and recall it after resizing.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><div class="ed-choices ed-row"></div><button data-swap>Swap panes</button></div><div class="ed-split ed-wall"><input type="range" min="25" max="75" step="1" value="56" aria-label="First pane share"></div><div class="ed-row"><button class="primary" data-save>Save layout</button><button data-restore disabled>Recall</button><span class="ed-dim" role="status"></span></div>'
    const split = $(".ed-split")
    const range = $("input")
    const first = pane("main.swift", "let peak = Peak(\n  elevation: 4478\n)")
    const second = pane("Terminal", "$ swift run\n4478 m")
    split.prepend(first)
    split.append(second)
    let columns = true, flipped = false, saved
    const pick = selectable($(".ed-choices"), ["Columns","Rows"], (_, index) => {
      columns = index === 0
      draw()
    })
    function draw() {
      split.classList.toggle("ed-stack", !columns)
      range.setAttribute("aria-orientation", columns ? "horizontal" : "vertical")
      split.style.setProperty("--ed-ratio", range.value + "%")
      first.style.order = flipped ? "3" : "1"
      second.style.order = flipped ? "1" : "3"
      first.style.flex = flipped ? "1" : "0 0 calc(var(--ed-ratio) - 6px)"
      second.style.flex = flipped ? "0 0 calc(var(--ed-ratio) - 6px)" : "1"
      const caption = range.value + " / " + (100 - range.value)
      range.setAttribute("aria-valuetext", caption)
      $("[role=status]").textContent = caption
    }
    function resize(event) {
      const r = split.getBoundingClientRect()
      const ratio = columns ? (event.clientX-r.left)/r.width : (event.clientY-r.top)/r.height
      range.value = String(Math.round(ratio*100))
      draw()
    }
    range.addEventListener("input", draw)
    range.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return
      event.preventDefault()
      range.focus({preventScroll:true})
      range.setPointerCapture(event.pointerId)
      resize(event)
    }
    range.onpointermove = e => { if (range.hasPointerCapture(e.pointerId)) resize(e) }
    range.ondblclick = () => { range.value = "50"; draw() }
    $("[data-swap]").onclick = () => { flipped = !flipped; draw() }
    $("[data-save]").onclick = () => {
      saved = {columns, flipped, ratio:range.value}
      $("[data-restore]").disabled = false
      $("[role=status]").textContent = "Saved · " + range.getAttribute("aria-valuetext")
    }
    $("[data-restore]").onclick = () => {
      columns = saved.columns
      flipped = saved.flipped
      range.value = saved.ratio
      pick(columns ? 0 : 1)
      draw()
      $("[role=status]").textContent = "Restored · " + range.getAttribute("aria-valuetext")
    }
    draw()
  })

const editor = demo("03", "Native code editor",
  "Edit a Swift snippet and watch the second pane update from the same buffer. Save to this demo or undo a change.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><div class="ed-choices ed-row"></div><span class="ed-dim" role="status"></span></div><div class="ed-pair"><textarea class="ed-edit" aria-label="Swift source" spellcheck="false" maxlength="720" autocapitalize="off"></textarea><div class="ed-panel ed-mirror"><div class="ed-caption">Second pane</div><div class="ed-code"></div></div></div><div class="ed-row"><button data-change>Insert print</button><button data-undo>Undo</button><button class="primary" data-save>Save</button></div>'
    const docs = ["let peak = \"Eiger\"\nlet height = 3967", "let unit = \"m\"\nlet region = \"Alps\""]
      .map(value => ({value,saved:value,undo:[]}))
    let active = 0
    const field = $("textarea")
    glyph($(".ed-caption"),"panels")
    function show() {
      const doc = docs[active]
      code($(".ed-code"), doc.value)
      $("[role=status]").textContent = doc.saved === doc.value ? "Saved" : "● Unsaved"
      $("[data-undo]").disabled = !doc.undo.length
      $("[data-save]").disabled = doc.saved === doc.value
      $("[data-change]").disabled = doc.value.length > 690
    }
    function load() { field.value = docs[active].value; show() }
    function edit(value) {
      const doc = docs[active]
      doc.undo.push(doc.value)
      if (doc.undo.length > 80) doc.undo.shift()
      doc.value = value
      show()
    }
    selectable($(".ed-choices"), ["Peak.swift","Units.swift"], (_, index) => { active = index; load() })
    field.oninput = () => edit(field.value)
    $("[data-change]").onclick = () => {
      edit(field.value + (active ? "\nprint(region, unit)" : "\nprint(peak, height)"))
      load()
    }
    $("[data-undo]").onclick = () => { docs[active].value = docs[active].undo.pop(); load() }
    $("[data-save]").onclick = () => { docs[active].saved = field.value; show() }
    load()
  })


const terminal = demo("04", "Integrated terminal",
  "Run a sample project, inspect its files or interrupt a timer with Ctrl+C. This terminal only recognizes the illustrated commands.",
  (root, $) => {
    root.innerHTML = '<div class="ed-panel ed-shell"><div class="ed-caption">Summit &nbsp; / &nbsp; Simulated zsh</div><div class="ed-transcript" role="log"></div><form class="ed-row"><span class="ed-mint">❯</span><input aria-label="Sample command" placeholder="Type a command" maxlength="60" spellcheck="false" autocapitalize="off" autocomplete="off"><button type="submit">Run</button></form></div><div class="ed-row ed-quick"></div>'
    const field = $("input"), log = $(".ed-transcript")
    const samples = {
      "ls":"Package.swift   README.md   Sources",
      "pwd":"/projects/Summit",
      "swift run":"Build complete\nMont Blanc   4806 m\nMatterhorn   4478 m\nEiger        3967 m",
      "git status":"On branch main\nWorking tree clean",
      "help":"ls · pwd · swift run · git status · sleep 5 · clear"
    }
    glyph($(".ed-caption"),"terminal")
    let timer
    function line(value, style) {
      log.append(make("div",style,value))
      while (log.childNodes.length > 24) log.firstChild.remove()
      log.scrollTop = log.scrollHeight
    }
    function setActive(active) {
      field.disabled = active
      $("form button").textContent = active ? "Interrupt" : "Run"
      root.querySelectorAll(".ed-quick button").forEach(b => b.disabled = active)
    }
    function interrupt() {
      clearTimeout(timer)
      timer = null
      line("^C  Interrupted","ed-gold")
      setActive(false)
    }
    function run(value) {
      if (timer) return interrupt()
      const cmd = value.trim()
      if (!cmd) { field.focus(); return }
      field.value = ""
      if (cmd === "clear") { log.replaceChildren(); return }
      line("❯ " + cmd, "ed-mint")
      if (cmd === "sleep 5") {
        line("Waiting 5 seconds…", "ed-dim")
        setActive(true)
        $("form button").focus()
        timer = setTimeout(() => {
          line("Finished","ed-blue")
          timer = null
          setActive(false)
        },5000)
      } else {
        line(Object.hasOwn(samples, cmd) ? samples[cmd] : "Unknown sample command. Type help for options.")
      }
    }
    $("form").onsubmit = event => { event.preventDefault(); run(field.value) }
    root.onkeydown = event => {
      if (timer && event.ctrlKey && event.key.toLowerCase() === "c") {
        event.preventDefault(); interrupt()
      }
    }
    for (const command of ["ls","pwd","swift run","git status","sleep 5","clear"]) {
      $(".ed-quick").append(button(command, () => run(command)))
    }
    run("ls")
    field.value = "swift run"
    return () => clearTimeout(timer)
  })

const search = demo("05", "Project search",
  "Search across a sample workspace and jump straight to the matching line. Try “peak” or narrow results to a single file.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><input class="ed-grow" value="elevation" aria-label="Search project" type="search" maxlength="60"><select aria-label="File filter"><option value="">All files</option></select></div><div class="ed-dim" role="status"></div><div class="ed-pair"><div class="ed-results"></div><div class="ed-panel ed-preview"><strong class="ed-caption"></strong><div class="ed-code"></div></div></div>'
    const field = $("input"), filter = $("select"), list = $(".ed-results")
    fileNames.forEach(file => filter.append(new Option(file,file)))
    let matches = [], active
    function jump(index) {
      if (!matches.length) return
      active = (index + matches.length) % matches.length
      const {file, line, token} = matches[active]
      const from = Math.max(0, line - 2)
      $(".ed-caption").textContent = file + " · Line " + (line + 1)
      code($(".ed-code"), examples[file].split("\n").slice(from, line + 3).join("\n"), token, from + 1)
      for (const [i, b] of [...list.children].entries()) b.setAttribute("aria-pressed", String(i === active))
      const current = list.children[active]
      const delta = current.getBoundingClientRect().top - list.getBoundingClientRect().top
      if (delta < 0 || delta + current.offsetHeight > list.clientHeight) list.scrollTop += delta
    }
    function find() {
      const q = field.value.trim().toLowerCase()
      matches = []
      list.replaceChildren()
      if (q) for (const file of fileNames) {
        if (filter.value && file !== filter.value) continue
        examples[file].split("\n").forEach((value,line) => {
          const at = value.toLowerCase().indexOf(q)
          if (at !== -1) matches.push({file,line,token:value.slice(at,at+q.length)})
        })
      }
      matches.forEach(({file,line},i) => list.append(button(file + " · " + (line+1), () => jump(i))))
      $("[role=status]").textContent = matches.length ? matches.length + (matches.length===1 ? " matching line" : " matching lines") + " · ↑ ↓ to jump" : q ? "No matching lines" : "Type to search"
      if (!matches.length) {
        list.replaceChildren(button("Try “peak”", () => { filter.value = ""; field.value = "peak"; find() }))
        $(".ed-caption").textContent = "Workspace"
        $(".ed-code").textContent = fileNames.join("\n")
      } else jump(0)
    }
    field.oninput = filter.onchange = find
    field.onkeydown = e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); jump(active + (e.key === "ArrowDown" ? 1 : -1))
      }
    }
    find()
  })

const git = demo("06", "Git changes",
  "Review two patches, stage individual files and commit the selected changes. Unstaged edits stay in the sample working tree.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><strong class="ed-grow">main</strong><span class="ed-dim" role="status"></span></div><div class="ed-patches"></div><form class="ed-row"><input class="ed-grow" aria-label="Commit message" value="Update summit guide" maxlength="70"><button class="primary">Commit</button></form><div class="ed-history ed-dim"></div>'
    const changes = [
      ["main.swift", "let height = 3960", "let height = 3967"],
      ["README.md", "# Alpine peaks", "# Summit"]
    ]
    glyph($("strong"),"branch")
    const staged = new Set(), committed = new Set()
    const input = $("input")
    function status() {
      $("form button").disabled = !input.value.trim() || !staged.size
      $("[role=status]").textContent = committed.size===2 ? "Working tree clean" : staged.size+" staged · "+(2-staged.size-committed.size)+" unstaged"
    }
    function draw() {
      const list = $(".ed-patches")
      list.replaceChildren()
      changes.forEach(([file,old,next],i) => {
        if (committed.has(i)) return
        const row = make("div","ed-panel ed-patch")
        const bar = make("div","ed-row")
        const control = button(staged.has(i)?"Unstage":"Stage", () => {
          if (staged.has(i)) staged.delete(i)
          else staged.add(i)
          control.textContent = staged.has(i)?"Unstage":"Stage"
          control.setAttribute("aria-label", control.textContent+" "+file)
          row.classList.toggle("ed-staged",staged.has(i))
          status()
        })
        control.setAttribute("aria-label",control.textContent+" "+file)
        bar.append(make("strong","ed-grow",file),control)
        row.append(bar,make("div","ed-minus","− "+old),make("div","ed-plus","+ "+next))
        list.append(row)
      })
      if (committed.size===2) list.append(button("Reset sample", () => {
        committed.clear()
        $(".ed-history").replaceChildren()
        input.value = "Update summit guide"
        draw()
      }))
      $("form").hidden = committed.size === 2
      status()
    }
    input.oninput = status
    $("form").onsubmit = e => {
      e.preventDefault()
      if (!staged.size || !input.value.trim()) return
      $(".ed-history").prepend(make("div","","Committed “"+input.value.trim()+"” · "+[...staged].map(i=>changes[i][0]).join(", ")))
      staged.forEach(i => committed.add(i))
      staged.clear()
      input.value = "Finish guide"
      draw()
    }
    draw()
  })

const tasks = demo("07", "Tasks & live browser",
  "Start a simulated server, edit the heading and save to refresh the preview. Switch the landscape to night and stop the task at any time.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><strong class="ed-grow">Serve Website</strong><button class="primary" data-start>Run task</button></div><div class="ed-pair"><form class="ed-panel ed-form"><strong class="ed-caption">index.html</strong><label>Page heading<input value="First light" maxlength="32"></label><button>Save heading</button><span class="ed-dim" role="status"></span></form><div class="ed-panel ed-site"><div class="ed-address">localhost · Preview</div><div class="ed-sky"><div class="ed-sun"></div><strong></strong><button type="button">Night view</button></div></div></div><div class="ed-code ed-mint ed-task-log" aria-live="polite"></div>'
    $(".ed-sky").insertAdjacentHTML("afterbegin", '<svg aria-hidden="true" viewBox="0 0 350 180" preserveAspectRatio="none"><path d="M0 81 67 35 107 59 183 0 282 66 309 45 350 62V180H0Z" fill="#475483"/><path d="m132 40 51-40 49 33-37-13-12 8-14-6Z" fill="#cbd6ef"/><path d="M0 80 80 61 156 100 208 82 241 101 310 63 350 51V180H0Z" fill="#233767"/><path d="M0 150Q110 103 147 121T350 106V180H0Z" fill="#0f203e"/></svg>')
    glyph($(".ed-address"),"browser")
    let online=false, night=false, saved="Blue hour"
    const field = $("input")
    function view() {
      $("[data-start]").textContent = online ? "Stop task" : "Run task"
      $(".ed-sky").classList.toggle("ed-offline",!online)
      $(".ed-sky").classList.toggle("ed-night",night)
      $(".ed-sky strong").textContent = online ? saved : "Server idle"
      $(".ed-sky button").hidden = !online
      $(".ed-sky button").textContent = night ? "Day view" : "Night view"
      $(".ed-task-log").textContent = online ? "Serving on port 8765 · GET / 200" : "Run Serve Website to open the page."
      $("form button").disabled = !field.value.trim() || saved === field.value.trim()
      $("[role=status]").textContent = saved === field.value.trim() ? "Saved" : field.value.trim() ? "Unsaved changes" : "Enter a heading"
    }
    field.oninput = view
    $("[data-start]").onclick = () => { online=!online; view() }
    $(".ed-sky button").onclick = () => { night=!night; view() }
    $("form").onsubmit = e => {
      e.preventDefault()
      if (!field.value.trim()) return
      saved = field.value.trim()
      view()
      if (online) $(".ed-task-log").textContent = "Saved index.html · Reloaded · GET / 200"
    }
    view()
  })


const studio = demo("08", "Appearance & shortcuts",
  "Adjust the editor’s colors and type size, then change the shortcut for the wallpaper gallery. Pick ⌘K to see a shortcut conflict.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><div class="ed-row ed-choices"></div><button data-reset>Reset</button></div><div class="ed-panel ed-studio"><div class="ed-code"></div><div class="ed-row"><span class="ed-grow">Wallpaper gallery</span><kbd></kbd></div></div><div class="ed-controls"><label>Type size <output></output><input type="range" aria-label="Type size" min="12" max="20" value="15"></label><label>Gallery shortcut<select><option>⌃⌥W</option><option>⌥⇧G</option><option>⌘K</option></select></label></div><div class="ed-dim" role="status"></div>'
    const field = $("input"), key = $("select"), preview = $(".ed-studio")
    code($(".ed-code"), "let name = \"Eiger\"\nlet height = 3967\nprint(name, height)")
    const pick = selectable($(".ed-choices"), ["Indigo","Pine","Plum"], (_, i) => {
      preview.dataset.palette = String(i)
    })
    function update() {
      $("output").textContent = field.value + " pt"
      $(".ed-code").style.fontSize = field.value + "px"
      const conflict = key.value === "⌘K"
      if (!conflict) $("kbd").textContent = key.value
      $("[role=status]").textContent = conflict ? "⌘K belongs to the command palette. Your previous shortcut is still active." : "Sample preferences applied"
    }
    field.oninput = key.onchange = update
    $("[data-reset]").onclick = () => {
      field.value = "15"
      key.selectedIndex = 0
      pick(0)
      preview.dataset.palette = "0"
      update()
    }
    update()
  })

const asCode = demo("09", "Workspace as code",
  "Edit the split and ratio in this layout excerpt. Preview the result instantly, then apply or undo the arrangement.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row"><strong class="ed-grow">layout.json · excerpt</strong><button data-preset>Try rows</button></div><div class="ed-pair"><textarea class="ed-edit" aria-label="Layout JSON excerpt" spellcheck="false" autocapitalize="off" maxlength="200"></textarea><div class="ed-panel ed-form"><strong class="ed-caption">Preview</strong><div class="ed-schema"><span>Editor</span><span>Shell</span></div></div></div><div class="ed-row"><button class="primary" data-apply>Apply</button><button data-undo>Undo</button><button data-reset>Reset</button></div><div class="ed-dim" role="status"></div>'
    const input = $("textarea"), schema = $(".ed-schema")
    glyph($("strong"),"file")
    const initial = {split:"columns", ratio:0.6}
    const stack = []
    let applied = initial, preview
    function validate() {
      try {
        const obj = JSON.parse(input.value)
        if (obj && Object.keys(obj).length === 2 && ["columns","rows"].includes(obj.split) &&
          typeof obj.ratio === "number" && obj.ratio>=0.02 && obj.ratio<=0.98) return obj
      } catch { /* Keep the last valid preview while editing. */ }
      return null
    }
    function update() {
      preview = validate()
      input.setAttribute("aria-invalid", String(!preview))
      if (preview) {
        schema.classList.toggle("ed-stack",preview.split === "rows")
        schema.firstElementChild.style.flex = String(preview.ratio)
        schema.lastElementChild.style.flex = String(1-preview.ratio)
      }
      $("[data-preset]").textContent = preview?.split === "rows" ? "Try columns" : "Try rows"
      $("[data-apply]").disabled = !preview || (applied.ratio === preview.ratio && applied.split === preview.split)
      $("[data-undo]").disabled = !stack.length
      $("[role=status]").textContent = preview ? "Active layout · "+applied.split+" · "+Math.round(applied.ratio*100)+"% editor" :
        "Use JSON with split set to columns or rows, and ratio from 0.02 to 0.98."
    }
    function set(obj) { input.value = JSON.stringify(obj, null, 2); update() }
    input.oninput = update
    $("[data-preset]").onclick = () => set(preview?.split==="rows" ? initial : {split:"rows",ratio:0.4})
    $("[data-apply]").onclick = () => {
      if (!preview) return
      stack.push(applied)
      applied = preview
      update()
    }
    $("[data-undo]").onclick = () => { if (stack.length) { applied = stack.pop(); set(applied) } }
    $("[data-reset]").onclick = () => { stack.length=0; applied=initial; set(initial) }
    set({split:"columns",ratio:0.7})
  })

const engine = demo("09.5", "Language tools & debugging",
  "Preview a symbol rename across two C files or step through a simulated debug session. Watch the local values change with each step.",
  (root, $) => {
    root.innerHTML = '<div class="ed-row ed-choices"></div><div class="ed-rename"><form class="ed-row"><input aria-label="New function name" value="peakHeight" maxlength="20" autocapitalize="off" spellcheck="false"><button class="primary">Apply rename</button><button type="button" data-undo>Undo</button></form><div class="ed-cards"></div><div class="ed-dim" role="status"></div></div><div class="ed-debug" hidden><div class="ed-panel ed-form"><div class="ed-caption">main.c · Simulated session</div><div class="ed-code"></div><div class="ed-vars ed-mint" role="status"></div></div><div class="ed-row"><button class="primary" data-step>Step over</button><button data-restart>Restart</button></div></div>'
    const name = $("input")
    let applied = "altitude", step = 0
    const undo = []
    selectable($(".ed-choices"), ["Rename symbol","Debugger"], (_, i) => {
      $(".ed-rename").hidden = i !== 0
      $(".ed-debug").hidden = i !== 1
    })
    function draw() {
      const next = name.value
      const valid = /^[A-Za-z_][A-Za-z_0-9]*$/.test(next) && !["int","return","void","main","if","while","for","switch","break","continue","struct","else","double","char","default","case","short","long","float","do","const","static","auto","unsigned","signed","enum","sizeof","goto","register","typedef","union","volatile","extern"].includes(next)
      const pending = valid && next !== applied
      const label = pending ? next : applied
      const cards = $(".ed-cards")
      cards.replaceChildren()
      for (const [file, line] of [["peak.c","int NAME(void) { return 4478; }"],["main.c","int height = NAME();"]]) {
        const card = make("div","ed-panel ed-ref")
        card.append(make("strong","ed-caption",file))
        if (pending) card.append(make("div","ed-minus", "− "+line.replace("NAME",applied)))
        card.append(make("div","ed-plus", (pending?"+ ":"")+line.replace("NAME",label)))
        cards.append(card)
      }
      $("form button").disabled = !pending
      $("[data-undo]").disabled = !undo.length
      $("[role=status]").textContent = !valid ? "Try a simple identifier such as summitMeters." : pending ? "Preview · 2 changes across 2 files" : "Both sample tabs use "+applied+"()"
    }
    name.oninput = draw
    $("form").onsubmit = e => {
      e.preventDefault()
      if ($("form button").disabled) return
      undo.push(applied); applied=name.value; draw()
    }
    $("[data-undo]").onclick = () => {
      if (!undo.length) return
      applied = undo.pop(); name.value = applied; draw()
    }
    function debug() {
      const src = $(".ed-debug .ed-code")
      code(src,"int main(void) {\n  int peak = 4478;\n  int base = 2860;\n  int climb = peak - base;\n  return climb;\n}")
      if (step < 4) src.children[step+1].classList.add("ed-current")
      $(".ed-vars").textContent = [
        "Paused at breakpoint · Line 2",
        "peak = 4478",
        "peak = 4478 · base = 2860",
        "peak = 4478 · base = 2860 · climb = 1618",
        "Program finished · Climb 1618 m"
      ][step]
      $("[data-step]").disabled = step === 4
    }
    $("[data-step]").onclick = () => { if (step<4) step++; debug() }
    $("[data-restart]").onclick = () => {step=0;debug()}
    draw();debug()
  })

const core = demo("33", "IDE Core 2.0",
  "Edit all seven occurrences together, undo as one change, then fold the structure. Atlas supports up to 512 cursors and semantic colors with a compatible server.",
  (root, $) => {
    root.innerHTML = '<form class="ed-row"><input aria-label="Replacement for seven matches" value="height" maxlength="16" spellcheck="false" autocapitalize="off"><button class="primary">Edit all 7</button><button type="button" data-undo disabled>Undo</button></form><div class="ed-panel ed-core"><div class="ed-row"><strong class="ed-grow">main.swift</strong><button data-fold>Fold Peak</button></div><div class="ed-code"></div></div><div class="ed-dim" role="status"></div>'
    const input = $("input")
    glyph($(".ed-core strong"),"cursor")
    const history = []
    let token = "elevation", folded = false
    function status() {
      const valid = /^[a-zA-Z_][a-zA-Z_0-9]*$/.test(input.value)
      $("form button").disabled = !valid || token === input.value
      $("[data-undo]").disabled = !history.length
      $("[role=status]").textContent = !valid ? "Enter a short identifier such as height." :
        folded ? "Two matches folded · Editing reveals them" : history.length ? "7 positions updated · One undo per edit" : "7 matches selected · Swift"
    }
    function render() {
      // Use slots so matching the new text never captures unrelated tokens.
      const source = folded ? "struct Peak { … }\n"+main.split("\n").slice(4).join("\n") : main
      const field = $(".ed-code")
      code(field, source, "elevation")
      field.querySelectorAll("mark").forEach((m,index) => {
        m.textContent=token
        m.style.animationDelay = index*24 + "ms"
      })
      $("[data-fold]").textContent = folded ? "Unfold Peak" : "Fold Peak"
      status()
    }
    input.oninput = status
    $("form").onsubmit = e => {
      e.preventDefault()
      if ($("form button").disabled) return
      history.push(token)
      token = input.value
      folded = false
      render()
    }
    $("[data-undo]").onclick = () => {
      if (!history.length) return
      input.value = token
      token = history.pop()
      folded = false
      render()
    }
    $("[data-fold]").onclick = () => { folded=!folded; render() }
    render()
  })

export default [home,layout,editor,terminal,search,git,tasks,studio,asCode,engine,core]
