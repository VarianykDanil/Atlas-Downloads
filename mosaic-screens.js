// A single file stem identifies the thumbnail, the original PNG and its demo.
// Only the viewport changes in the mosaic. The viewer shows the entire window.
export const screens = {
  Summit: ['Swift editor',33,'The same selection appears seven times in Summit. Edit the matches together and undo them in one step.'],
  Cursors: ['Multiple cursors',33,'Choose the multi-cursor shortcut and control whether selections match whole words or respect case.'],
  Fold: ['Code folding',33,'Collapse the Peak declaration to focus on the loop that ranks mountains by elevation.'],
  Workbench: ['Unified Workbench',58,'Keep the TypeScript shipping rule, its failing test and the problem list in the same workspace.'],
  Debugger: ['Universal Debugger',51,'Stop on a Python breakpoint and check the subtotal, discount and call stack.'],
  Compare: ['Compare debugger stops',51,'Pin one stop as a baseline. The next pause shows exactly which values changed.'],
  TestLoop: ['Test Loop',62,'Run one Python test and check the lines it covers. Watch saves to run it again after the next edit.'],
  LanguagePacks: ['Language Packs',61,'Check the server, runtime and formatter Atlas uses for a TypeScript project.'],
  MemberCompletion: ['Member completion',62,'Choose which suggestions appear after an operator and which sources Atlas should consult.'],
  ProjectSearch: ['Project search',59,'Search for shipping across a project and preview a matching line in its file.'],
  ProjectSymbols: ['Workspace symbols',60,'Find the preferredRoute declaration in an unsaved Swift file without leaving search.'],
  ProjectEngine: ['Review replacements',60,'Compare the lines that will change and choose which replacements to apply.'],
  LargeViewer: ['Large file viewer',59,'Read a 100 MB log in pages and jump directly to a byte or line.'],
  Engine: ['Extension Engine',42,'Trailhead scans a Swift file for unfinished work. Inspect its script and permissions before running it.'],
  Gallery: ['Tool Gallery',42,'Open JSON Lens to see the commands it adds and choose how it handles duplicate keys.'],
  Layouts: ['Saved layouts',34,'Switch between review, coding and debugging layouts and choose which display to use.'],
  Home: ['Atlas Home',45,'Reopen a workspace or launch a favorite tool from the Atlas home screen.'],
  Canvas: ['Workspace canvas',48,'Arrange a Python editor, the live constellation preview, a terminal and a relationship graph on one canvas.'],
  Runtime: ['Runtime Explorer',39,'Follow a single request from a button through the API and database. The bars show where the time went.'],
  Pipeline: ['Pipeline Studio',46,'Find the failed test in a delivery pipeline and see which step it blocked.'],
  Builder: ['Visual App Builder',50,'Design the Orbit habit tracker. Select a layer to adjust its content and style beside the live preview.'],
  Database: ['Database Studio Pro',37,'Trace the relationships between orders, customers and receipts, then inspect a foreign key.'],
  Inspector: ['Live UI Inspector',36,'Select the Blue hour headline and inspect its bounds, CSS selector and box model.'],
  API: ['API Studio',38,'Inspect the GraphQL query, the returned delivery details and the tests that passed.'],
  Infrastructure: ['Infrastructure Studio',44,'Rehearse a deployment with two replicas and inspect the proposed memory and scaling changes.'],
  Explorer: ['Visual Code Explorer',35,'Follow the legend function from its calling test to the palette and foreground helpers.'],
  Multiplayer: ['Multiplayer Workspace',43,'Follow a teammate’s cursor through a Swift function and discuss the edge case in chat.'],
  TimeTravel: ['Time Travel Debugger',40,'Move through recorded events and compare the checkout variables against a passing run.'],
  Dispatch: ['Dispatch Lab',15,'Replay a checkout with a different shipping rule and compare the two totals.'],
  Intelligence: ['Atlas Intelligence',41,'Read the failed test, inspect the proposed edit and decide whether to apply it.'],
  Intelligence2: ['Atlas Intelligence 2.0',49,'Select the files to share, review the plan for a rename and compare the edits across files.'],
  Fix: ['Fix and Verify',47,'Compare the proposed change with the original condition and inspect the verification results.'],
  GitStudio: ['Git Studio',52,'Trace a merge through the branch history and inspect the changes in a selected file.'],
  MergeStudio: ['Merge Studio',53,'Compare the current branch, common ancestor and incoming changes while resolving a conflict.'],
  ReviewStudio: ['Review Studio',54,'Review the shipping rule side by side and leave feedback on the exact line.'],
  PullStudio: ['Pull Request Studio',55,'Open a Beacon Maps pull request and inspect the changes to the route.'],
  InlineReview: ['Inline review',63,'Draft a question on an added line and preview it before submitting the review.'],
  ActionsStudio: ['GitHub Actions Studio',56,'Check the job timeline to see why the shipping test stopped deployment.'],
  GitWorkflow: ['GitHub Workflow',63,'Review the staged change before committing it. Atlas tracks which revision passed verification.'],
  ReleaseStudio: ['GitHub Release Studio',57,'Compare downloads by platform and verify a release asset against its expected checksum.']
}

// Fall back to the public PNG if a preview is missing or cannot decode.
export function loadScreen(img,file) {
  img.onerror=()=>{
    img.onerror=null
    img.src='./'+file+'.png'
  }
  img.src='./media/screens/'+file+'.webp'
}

export const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`

// Each view specifies a capture, magnification and focal point in percent.
// Optional labels let the reader switch between related captures in place.
export function tile(position, ...views) {
  const [first] = views[0]
  const [title, id] = screens[first]
  const frames = views.map(([file, zoom=1, x=50, y=50], i) =>
    `<img data-file="${file}" alt="" decoding="async" fetchpriority="low" style="--focus:${x}% ${y}%;--zoom:${zoom}"${i ? ' hidden' : ''}>`).join('')
  const controls = views[0][4] ? `<div class="mx-switch" role="group" aria-label="Choose a screenshot">
    ${views.map((view,i)=>`<button type="button" aria-pressed="${!i}">${view[4]}</button>`).join('')}
  </div>` : ''
  return `<div class="mx-card ${position}" data-label="${title}" data-demo="${id}">
    <div class="mx-frames">${frames}</div>
    <button class="mx-expand" type="button" aria-label="Enlarge ${title} screenshot" aria-haspopup="dialog">
      <span data-title="${title}">${icon('zoom')}</span>
    </button>
    ${controls}
  </div>`
}
