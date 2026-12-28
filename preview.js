const scenes = {
  Summit: ["Select seven matches with ⌃⌥D.", "Seven occurrences of elevation selected in the Summit Swift example"],
  Cursors: ["Type once to edit all seven.", "Seven edits and the IDE Core cursor settings in Atlas"],
  Fold: ["Collapse a block in one pane.", "Summit with the body of struct Peak folded"]
}
const group = document.querySelector(".switch")
const photo = document.querySelector("#example")
const zoom = document.querySelector("#enlarge")
const caption = document.querySelector("#description")
group.hidden = false
for (const choice of group.querySelectorAll("button")) {
  choice.addEventListener("click", () => {
    const name = choice.dataset.view
    for (const item of group.querySelectorAll("button")) {
      item.setAttribute("aria-pressed", String(item === choice))
    }
    const [message, alt] = scenes[name]
    photo.alt = alt
    photo.src = zoom.href = "./" + name + ".png"
    caption.textContent = message
  })
}
