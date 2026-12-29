// Self-contained examples from the sample projects bundled with Atlas 0.33.
// No project code executes here. All input stays in the mounted demo.
const percent = (value, total) => 100 * value / total
const f = n => n.toFixed(1)
const isQuiet = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function demo(id, name, description, setup) {
  return {
    id, name, description,
    mount(host) {
      const app = document.createElement('div')
      app.className = 'ob-demo'
      host.replaceChildren(app)
      const dispose = setup(app, selector => app.querySelector(selector))
      return () => { dispose?.(); app.remove() }
    }
  }
}
function choice(label, options, selected = 0) {
  return `<div role="group" aria-label="${label}" class="ob-switch">${options.map((item, i) =>
    `<button type="button" aria-pressed="${i === selected}" data-choice="${i}">${item}</button>`).join('')}</div>`
}
function onChoice(parent, change) {
  const buttons = parent.querySelectorAll('[data-choice]')
  buttons.forEach(button => {
    button.onclick = () => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(button === b))
      change(Number(button.dataset.choice))
    }
  })
}
function top(title, controls) {
  return `<div class="ob-top"><strong>${title}</strong>${controls}</div>`
}
function summary() {
  return '<div class="ob-summary" role="status"></div>'
}
function line(label, value) {
  return `<div class="ob-between"><span>${label}</span><strong>${value}</strong></div>`
}

const tests = demo('24', 'Test Lab',
  'Run the Beacon sample suite and fix its Saturday failure. Atlas lets you rerun failed tests and jump from an assertion to its source.',
  (app, $) => {
    const cases = [['Monday', 0, 9, true], ['Closing time', 4, 17, false], ['Weekend', 5, 12, false]]
    app.innerHTML = top('Beacon · 3 tests', '<button type="button" class="primary" data-run>Run tests</button>') +
      `<div class="ob-tests">${cases.map(([name, d, h]) =>
        `<div><b>${name}</b><span>${['Mon','Tue','Wed','Thu','Fri','Sat'][d]} · ${h === 9 ? '09' : h}:00</span><strong>Ready</strong></div>`).join('')}
      </div>
      <div class="ob-top"><label>Weekday rule
        <select aria-label="Weekday rule"><option value="6">Day &lt; 6</option><option value="5">Day &lt; 5</option><option value="4">Day &lt; 4</option></select>
      </label><button type="button" data-fix>Use weekdays only</button></div>` + summary()
    const output = $('.ob-summary'), run = $('[data-run]'), fix = $('[data-fix]'), rule = $('select')
    const results = app.querySelectorAll('.ob-tests strong')
    let timer
    function update() {
      clearTimeout(timer)
      const limit = Number(rule.value)
      const checks = cases.map(([, d, h, expected]) => (d < limit && h >= 9 && h < 17) === expected)
      const count = checks.filter(Boolean).length
      rule.disabled = fix.disabled = run.disabled = true
      output.textContent = 'Checking opening hours…'
      results.forEach(status => { status.className = ''; status.textContent = '…' })
      function test(index) {
        const valid = checks[index]
        results[index].textContent = valid ? '✓ Pass' : '× Fail'
        results[index].className = valid ? 'ob-good' : 'ob-bad'
        if (index < checks.length - 1) {
          if (isQuiet()) test(index + 1)
          else timer = setTimeout(() => test(index + 1), 190)
          return
        }
        rule.disabled = run.disabled = false
        fix.disabled = limit === 5
        run.textContent = 'Run again'
        output.textContent = count + ' of 3 passed. ' + (limit === 6 ? 'Saturday is day 5 and should be closed.' :
          limit === 5 ? 'Open Monday to Friday, 09:00–17:00.' : 'These tests pass, but Friday is excluded. Add a Friday test.')
      }
      test(0)
    }
    run.onclick = update
    fix.onclick = () => { rule.value = '5'; update() }
    rule.onchange = update
    output.textContent = 'Beacon opens on weekdays only. Monday is day 0.'
    return () => clearTimeout(timer)
  })

const projectMap = demo('25', 'Project Map',
  'Follow a Python import across files, spot a cycle, or see what depends on a module. Switch views to explore the same project.',
  (app, $) => {
    // Selected edges from Constellation. Arrows point toward the imported module.
    const nodes = [['main', 16, 15], ['guide', 50, 15], ['chart', 84, 15],
      ['stars', 16, 83], ['theme', 50, 83], ['coordinates', 84, 83]]
    const edges = [[0,1,'M16 15H50'], [1,2,'M50 15H84'], [2,1,'M84 15C84 53 50 53 50 15'],
      [1,3,'M50 15L16 83'], [1,4,'M50 15V83'], [2,4,'M84 15L50 83'], [2,5,'M84 15V83'], [5,3,'M84 83C84 60 16 60 16 83']]
    const arrows = ['31 12 34 15 31 18','65 12 68 15 65 18','69 39 66 42 69 45',
      '', '48 45 50 50 52 45','66 44 65 53 70 48','82 45 84 50 86 45','']
    const focus = [[1,6], [1,2], [0,1,4,5]]
    const captions = [
      'guide.py → chart.py → coordinates.py. The shortest path takes two imports.',
      'guide.py and chart.py import each other. The guide defers its chart import until needed.',
      'A theme change may affect 3 files. The chart and guide import it directly. The entry point uses the guide.'
    ]
    app.innerHTML = top('Constellation', choice('Dependency view', ['Path','Cycle','Impact'])) +
      `<div class="ob-graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${edges.map(([, , path]) => `<path d="${path}" vector-effect="non-scaling-stroke"/>`).join('')}
        ${arrows.map(points => `<polygon points="${points}"/>`).join('')}
      </svg>${nodes.map(([file,x,y]) => `<div style="left:${x}%;top:${y}%">${file}<span>.py</span></div>`).join('')}</div>` + summary()
    function highlight(mode) {
      const active = new Set(focus[mode].flatMap(i => edges[i].slice(0,2)))
      $('.ob-graph').dataset.mode = mode
      app.querySelectorAll('path').forEach((p,i) => p.classList.toggle('ob-lit',focus[mode].includes(i)))
      app.querySelectorAll('polygon').forEach((p,i) => p.classList.toggle('ob-lit',focus[mode].includes(i)))
      app.querySelectorAll('.ob-graph > div').forEach((n,i) => n.classList.toggle('ob-lit',active.has(i)))
      $('.ob-summary').textContent = captions[mode]
    }
    onChoice(app,highlight)
    highlight(0)
  })

const coverage = demo('26', 'Coverage Studio',
  'Compare Prism’s two coverage reports. Select a file to see exactly which executable lines the tests missed.',
  (app, $) => {
    // File, executable lines, missed lines in the baseline and current reports.
    const files = [
      ['colors',11,[],[]], ['contrast',15,[2,5,6,7,8,9,12,13,14,17,18,19,22,23,24],[]],
      ['export',10,[],[2,4,7,8,9,10,11,12,13,14]], ['gradient',10,[2,5,6,7,8,9,12,13,14,15],[7,14]],
      ['main',9,[2,3,6,7,8,9,10,13,14],[14]], ['palette',19,[17,20,21,22,23,25],[21,25]],
      ['preview',9,[],[2,5,6,7,8,9,10,11,12]], ['tokens',4,[6],[6]]
    ]
    let file = 5, run = 1
    app.innerHTML = top('Prism',choice('Coverage report',['Baseline','Current'],run)) +
      '<div data-count></div><div class="ob-files" role="group" aria-label="Coverage by file"></div>' + summary()
    const list = $('.ob-files')
    list.innerHTML = files.map(([name]) => `<button type="button">${name}.py<strong></strong><i></i></button>`).join('')
    const targets = list.querySelectorAll('button')
    function paint() {
      let total = 0, covered = 0
      targets.forEach((target,i) => {
        const size = files[i][1], hits = size - files[i][run + 2].length
        total += size
        covered += hits
        target.setAttribute('aria-pressed', String(i === file))
        target.querySelector('strong').textContent = hits + '/' + size
        target.querySelector('i').style.width = percent(hits,size) + '%'
      })
      $('[data-count]').innerHTML = line(covered + ' of ' + total + ' lines covered', f(percent(covered,total)) + '%')
      const row = files[file], missed = row[run + 2]
      $('.ob-summary').textContent = row[0] + '.py · ' + (missed.length ? 'Missed lines ' + missed.join(', ') : 'All executable lines covered.')
    }
    targets.forEach((btn,i) => { btn.onclick = () => { file = i; paint() } })
    onChoice(app,i => { run = i; paint() })
    paint()
  })

const performance = demo('27', 'Performance Studio',
  'Explore Ember’s recorded CPU samples. Select a stack to zoom, then compare the same path before and after palette caching.',
  (app, $) => {
    // Exclusive milliseconds. The width of each node includes its descendants.
    const frame = (name,before,after,...children) => ({name,before,after,children})
    const tree = frame('render',50.311,22.256,
      frame('heightmap',74.461,89.025,frame('elevation',36.224,82.955,frame('ridges',565.498,406.684),frame('ripples',211.307,252.913))),
      frame('lookup_table',0,2.023,frame('gradient',0,2.023,frame('blend',0,0,frame('mix',0,2.023)))),
      frame('scanline',98.61,87.002,frame('shade',30.187,36.419,
        frame('color_at',112.697,141.631,frame('gradient',177.095,0,frame('blend',70.436,0,frame('mix',543.361,0)))),
        frame('sunlight',110.685,70.816,frame('diffuse',499.087,370.264,frame('normal_length',142.884,143.654))),
        frame('tint',402.49,469.406))))
    let field = 'before', selected = tree
    const total = node => node[field] + node.children.reduce((sum,c) => sum + total(c),0)
    app.innerHTML = top('Ember · 36 renders',choice('CPU profile',['Baseline','Cached'])) +
      '<div class="ob-flame" role="group" aria-label="CPU time by function"></div><div class="ob-top"><b data-cpu></b><button type="button" data-reset>Full stack</button></div>' + summary()
    const graph = $('.ob-flame'), reset = $('[data-reset]')
    function draw() {
      if (!total(selected)) selected = tree
      const span = total(selected)
      graph.replaceChildren()
      function visit(node, left, depth) {
        const duration = total(node), width = percent(duration,span)
        if (width < 1) return
        const button = document.createElement('button')
        button.type = 'button'
        button.style.cssText = `--depth:${depth};width:${width}%;left:${left}%;`
        button.textContent = node.name
        button.setAttribute('aria-label', node.name + ' · ' + f(duration) + ' ms')
        button.setAttribute('aria-pressed', String(node === selected))
        button.onclick = () => { selected = node === selected ? tree : node; draw(); graph.firstElementChild.focus({preventScroll:true}) }
        graph.append(button)
        for (const child of node.children) {
          visit(child, left, depth+1)
          left += percent(total(child),span)
        }
      }
      visit(selected,0,0)
      reset.disabled = selected === tree
      $('[data-cpu]').textContent = selected.name + ' · ' + f(span) + ' ms'
      $('.ob-summary').textContent = selected === tree ?
        'The mix function used ' + (field === 'before' ? '17.4%' : '0.1%') + ' of CPU time. Wider bars account for more time.' :
        f(percent(span,total(tree))) + '% of all CPU time · ' + f(selected[field]) + ' ms in this function alone.'
    }
    reset.onclick = () => { selected = tree; draw() }
    onChoice(app,i => { field = i ? 'after' : 'before'; draw() })
    draw()
  })


const trace = demo('28','Trace Studio',
  'Compare two berth reservations and inspect the timing of each service. Select the failed hold to see how a retry recovered the request.',
  (app,$) => {
    // Selected Harbor spans as [name, serial offset, duration, parallel offset, duration, detail].
    const spans = [
      ['Manifest',.013,16.076,.013,15.516,'Read the vessel’s manifest before checking its approach.'],
      ['Forecast tide',16.149,86.341,15.658,86.793,'The tide forecast can run at the same time as the tow plan.'],
      ['Plan tow',102.546,55.066,15.681,58.789,'The tow plan is the shortest approach check.'],
      ['Select berth',157.658,125.085,15.702,124.896,'The longest of the three approach checks determines when parallel checks finish.'],
      ['Hold failed',282.814,37.060,140.725,36.260,'A stale lease blocked the first write. The service requested a fresh lease.'],
      ['Refresh',319.913,23.077,177.047,23.084,'A new lease made it safe to retry the hold.'],
      ['Retry hold',343.042,37.064,200.184,36.368,'The second write succeeded and secured the berth.'],
      ['Notify pilot',380.166,47.065,236.672,46.884,'Send the final reservation to the pilot.'],
      ['Update board',427.268,31.437,236.690,32.071,'Update the dispatch board.']
    ]
    let run = 1, selected = 3
    app.innerHTML = top('Harbor',choice('Execution order',['Serial','Parallel'],run)) +
      '<div data-timing></div><div class="ob-waterfall" role="group" aria-label="Recorded spans"></div>' + summary()
    const chart = $('.ob-waterfall')
    chart.innerHTML = spans.map(([label],i) => `<button type="button"><span>${label}</span>
      <span class="ob-track"><i class="${i === 4 ? 'ob-fail' : i === 6 ? 'ob-retry' : ''}"></i></span><span data-duration></span></button>`).join('')
    const rows = chart.querySelectorAll('button')
    function paint() {
      const total = [458.711,283.621][run], offset = 1 + 2*run
      $('[data-timing]').innerHTML = line('Reserve berth',total + ' ms')
      rows.forEach((row,i) => {
        const bar = row.querySelector('i'), duration = spans[i][offset+1]
        bar.style.left = percent(spans[i][offset],total) + '%'
        bar.style.width = percent(duration,total) + '%'
        row.querySelector('[data-duration]').textContent = f(duration) + ' ms'
        row.setAttribute('aria-pressed',String(selected===i))
      })
      $('.ob-summary').textContent = spans[selected][0] + ' · ' + spans[selected][5]
    }
    rows.forEach((row,i) => { row.onclick=()=>{ selected=i; paint() } })
    onChoice(app,i=>{ run=i; paint() })
    paint()
  })

const logs = demo('29','Log Studio',
  'Group repeated errors, then follow a single frame through a retry. These relay events come from the Signal Bay sample.',
  (app,$) => {
    const errors = [37156,37867,38818,39365,40046]
    const retry = [156,197,238,279,320]
    const time = ms => '21:14:' + (ms/1000).toFixed(3)
    let selected = 0
    app.innerHTML = top('Signal Bay',choice('Log view',['Timeouts','Related'])) +
      '<div data-count></div><div class="ob-events"></div>' + summary()
    const list = $('.ob-events')
    function paint(related) {
      const frame = selected+4117, timeout = errors[selected], start = timeout+124, ack = start+retry[selected]
      $('[data-count]').innerHTML = related ? line('Frame ' + frame,'Relay events') : line('Relay timeout','5 occurrences')
      if (related) {
        const entries = [[timeout-480,'Sent to North'],[timeout,'Timed out after 480 ms'],[start,'Retried via South'],[ack,'Acknowledged']]
        list.innerHTML = entries.map(([at,text],i) => `<div><time>${time(at)}</time><span class="${i===1?'ob-bad':i===3?'ob-good':''}">${text}</span></div>`).join('')
        $('.ob-summary').textContent = 'Frame ' + frame + ' recovered. South took ' + retry[selected] + ' ms to acknowledge the retry.'
      } else {
        list.innerHTML = errors.map((at,i) => `<button type="button" aria-pressed="${i===selected}"><time>${time(at)}</time>
          <span>Frame ${4117+i}</span><b class="ob-bad">Error</b></button>`).join('')
        const rows = list.querySelectorAll('button')
        rows.forEach((row,i) => { row.onclick = () => {
          selected = i
          app.querySelectorAll('[data-choice]')[1].click()
          app.querySelectorAll('[data-choice]')[1].focus({preventScroll:true})
        }})
        $('.ob-summary').textContent = 'Each North relay call timed out after 480 ms. Select a frame to follow its retry.'
      }
    }
    onChoice(app,paint)
    paint(0)
  })

// Ingest latency in milliseconds, sampled once a second in Tidepool.
// Baseline differs only during the archive compaction job.
const latency = [
  84,90,85,77,101,87,82,88,99,84,61,78,83,56,75,98,95,119,109,124,117,93,97,108,
  87,74,83,101,84,68,71,68,66,55,71,69,44,60,75,64,71,79,90,74,88,108,96,80,
  77,95,87,95,107,122,124,111,101,99,58,69,74,65,82,93,90,80,77,98,98,55,79,79,
  64,41,62,69,55,49,68,72,68,78,93,117,217,334,468,522,601,660,675,601,608,503,401,240,
  94,71,56,63,70,74,73,69,102,96,85,83,99,89,76,75,75,52,54,67,71,56,63,78,
  72,72,105,119,118,136,162,155,121,113,100,66,53,59,62,51,43,52,82,64,61,76,87,81
]
const baseline = latency.slice()
baseline.splice(83,14,85,73,103,104,104,111,139,168,112,104,101,76,43,54)
const stamp = t => '08:0' + Math.floor(t/60) + ':' + String(t%60).padStart(2,'0')
const pointY = value => (700 - value) / 7
function plot(values, threshold) {
  const x = i => 100*i/(values.length-1)
  const path = values.map((v,i)=> x(i).toFixed(2) + ',' + pointY(v).toFixed(2)).join(' ')
  const y = pointY(threshold)
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <polygon class="ob-fill" points="0,100 ${path} 100,100"/>
    <polyline points="${path}" class="ob-signal" vector-effect="non-scaling-stroke"/>
    <line class="ob-limit" x1="0" y1="${y}" x2="100" y2="${y}" vector-effect="non-scaling-stroke"/>
  </svg>`
}
function graph() {
  return '<div class="ob-plot"><div data-plot></div><span class="ob-marker"></span></div><div class="ob-axis"></div>'
}
function mark($,x,y) {
  const marker = $('.ob-marker')
  marker.style.left = x + '%'
  marker.style.top = pointY(y) + '%'
}
function slider(name,min,max,value,step=1) {
  return `<input type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${name}">`
}
const metrics = demo('30','Metrics Studio',
  'Inspect 144 request times in Tidepool. Move through the spike and compare any reading against its baseline.',
  (app,$) => {
    app.innerHTML = top('Ingest · Latency',choice('Series',['Current','Baseline'])) +
      '<div data-point></div>' + graph() + slider('Sample time',0,143,90) +
      '<div class="ob-top"><span data-over></span><button type="button" data-peak>Jump to peak</button></div>' + summary()
    let data = latency
    const range = $('input')
    function sample(index) {
      range.value = index
      range.setAttribute('aria-valuetext',stamp(index) + ' UTC')
      $('[data-point]').innerHTML = line(stamp(index)+' UTC',data[index] + ' ms')
      const delta = latency[index] - baseline[index]
      $('.ob-summary').textContent = 'Current ' + latency[index] + ' ms · Baseline ' + baseline[index] + ' ms · Change ' + (delta>0?'+':'') + delta + ' ms'
      mark($,percent(index,143),data[index])
    }
    function refresh() {
      $('[data-plot]').innerHTML = plot(data,400)
      $('.ob-axis').innerHTML = '<span>08:00:00</span><span>08:01:00</span><span>08:02:23</span>'
      $('[data-over]').textContent = data.filter(n=>n>400).length + ' above 400 ms'
      sample(Number(range.value))
    }
    $('.ob-plot').onclick = e => {
      const b = e.currentTarget.getBoundingClientRect()
      sample(Math.max(0,Math.min(143,Math.round(143*(e.clientX-b.left)/b.width))))
    }
    range.oninput = () => sample(Number(range.value))
    $('[data-peak]').onclick = () => sample(data.indexOf(Math.max(...data)))
    onChoice(app,i=>{ data = i ? baseline : latency; refresh() })
    refresh()
  })

const reliability = demo('31','Reliability Studio',
  'Set a latency objective and a deadline. See exactly how many requests can miss before Tidepool runs out of error budget.',
  (app,$) => {
    app.innerHTML = top('Tidepool · Objective',choice('Target success rate',['95%','99%','100%'],1)) +
      `<div class="ob-dials"><div class="ob-ring"><b></b></div><div data-budget></div></div>
      <div data-deadline></div>${slider('Deadline in milliseconds',300,700,500,25)}` + summary()
    let target = 99
    function update() {
      const threshold = Number($('input').value)
      const misses = latency.filter(n=>n>threshold).length
      const size = latency.length, success = percent(size-misses,size)
      const allowed = Math.floor(size*(100-target)/100), left = allowed-misses
      $('.ob-ring').style.setProperty('--success',success+'%')
      $('.ob-ring b').textContent = success.toFixed(2)+'%'
      $('[data-budget]').innerHTML = line('On time',(size-misses)+' / '+size) + line('Allowed misses',allowed) + line('Actual misses',misses)
      $('[data-deadline]').innerHTML = line('Deadline',threshold+' ms')
      $('input').setAttribute('aria-valuetext',threshold+' milliseconds')
      $('.ob-summary').innerHTML = left < 0 ?
        `<b class="ob-bad">Outside target</b> · ${-left} more ${left===-1?'miss':'misses'} than allowed.` :
        `<b class="ob-good">On target</b> · ${left} ${left===1?'miss':'misses'} remaining.`
    }
    onChoice(app,i=>{ target=[95,99,100][i]; update() })
    $('input').oninput = update
    update()
  })

const monitor = demo('32','Live Monitor',
  'Replay the Tidepool incident. Playback pauses on the first burn alert. Step forward twice to inspect the peak.',
  (app,$) => {
    const start = 82, finish = 101, alert = 88
    let cursor = start, timer
    app.innerHTML = top('Tidepool · Replay', '<button type="button" class="primary" data-play>Play</button>') +
      '<div data-read></div>' + graph() +
      `<div class="ob-playback"><button type="button" aria-label="Previous sample" data-prev>←</button>
      ${slider('Replay position',start,finish,start)}
      <button type="button" aria-label="Next sample" data-next>→</button></div>` + summary()
    const play = $('[data-play]'), seek = $('input')
    const stop = () => { clearInterval(timer); timer = undefined }
    function render() {
      const values = latency.slice(cursor-59,cursor+1)
      const misses = values.filter(v=>v>500).length
      $('[data-plot]').innerHTML = plot(values,500)
      mark($,100,latency[cursor])
      $('.ob-axis').innerHTML = `<span>${stamp(cursor-59)}</span><span>500 ms deadline</span><span>${stamp(cursor)}</span>`
      $('[data-read]').innerHTML = line(stamp(cursor)+' UTC',latency[cursor]+' ms')
      seek.value = cursor
      seek.setAttribute('aria-valuetext',stamp(cursor)+' UTC')
      $('[data-prev]').disabled = cursor<=start
      $('[data-next]').disabled = cursor>=finish
      play.textContent = timer ? 'Pause' : cursor === finish ? 'Replay' : cursor === start ? 'Play' : 'Resume'
      const event = cursor === alert ? 'Burn alert · ' : cursor === 90 ? 'Peak · ' : ''
      $('.ob-summary').textContent = event + misses + (misses===1?' miss':' misses') + ' in the last 60 requests.'
    }
    function jump(t) {
      stop()
      cursor = t
      render()
    }
    play.onclick = () => {
      if (timer) return jump(cursor)
      if (cursor === finish) cursor = start
      timer = setInterval(()=>{
        cursor++
        if (cursor === alert || cursor === finish) stop()
        render()
      },470)
      render()
    }
    $('[data-prev]').onclick = () => jump(cursor-1)
    $('[data-next]').onclick = () => jump(cursor+1)
    seek.oninput = () => jump(Number(seek.value))
    render()
    return stop
  })

export default [tests,projectMap,coverage,performance,trace,logs,metrics,reliability,monitor]
