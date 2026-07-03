/* ==========================================================================
   APP INITIALIZATION & THEME HANDLING
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Simulate load delay to show off the cool Java Mug steam animation loader
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('fade-out');
    showToast('💡 Welcome to Java Operators Virtual Lab!', 'info');
  }, 1200);

  // Initialize UI components
  initSidebar();
  initTheme();
  initProgressTracker();
  initAccordions();
  
  // Set initial simulator states
  runArithmetic('+');
  runUnary('post-inc');
  runAssignment('=');
  runRelational('>');
  runLogical();
  runBitwise('&');
  runShift('<<');
  
  // Set current date in certificate
  document.getElementById('certDateVal').innerText = new Date().toISOString().split('T')[0];

  // Set event listener for expression simulator input
  document.getElementById('exprInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      simulateExpression();
    }
  });

  // Back to top scroll listener
  const backToTopBtn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.style.display = 'flex';
    } else {
      backToTopBtn.style.display = 'none';
    }
  });
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// Sidebar navigation & toggles for mobile view
function initSidebar() {
  const hamburger = document.getElementById('menuHamburger');
  const sidebar = document.getElementById('sidebar');
  const closeBtn = document.getElementById('mobileCloseBtn');
  const navLinks = document.querySelectorAll('.nav-link');

  hamburger.addEventListener('click', () => {
    sidebar.classList.add('active');
  });

  closeBtn.addEventListener('click', () => {
    sidebar.classList.remove('active');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      sidebar.classList.remove('active');
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Update Top Nav Title
      const text = link.innerText.replace(/[^\w\s&]/g, '').trim();
      document.getElementById('currentSectionTitle').innerText = text;
    });
  });
}

// Light & Dark theme toggle controller
function initTheme() {
  const themeBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    showToast(`Switched to ${newTheme.toUpperCase()} theme`, 'info');
  });
}

/* ==========================================================================
   PROGRESS TRACKER SYSTEM
   ========================================================================== */

const totalTopicsList = [
  'intro', 'arithmetic', 'unary', 'assignment', 'relational',
  'logical', 'bitwise', 'shift', 'ternary', 'precedence',
  'comparisons', 'practice', 'quiz'
];
let completedTopics = JSON.parse(localStorage.getItem('completedTopics')) || [];

function initProgressTracker() {
  // Bind completion mark buttons
  const completeButtons = document.querySelectorAll('.section-complete-btn');
  completeButtons.forEach(btn => {
    const target = btn.dataset.target;
    
    // Set initial visual state based on stored progress
    if (completedTopics.includes(target)) {
      setButtonCompleted(btn);
    }

    btn.addEventListener('click', () => {
      toggleTopicCompletion(target, btn);
    });
  });

  updateProgressVisuals();
}

function toggleTopicCompletion(topicId, buttonElement) {
  if (completedTopics.includes(topicId)) {
    // Uncheck
    completedTopics = completedTopics.filter(t => t !== topicId);
    buttonElement.innerText = `Mark ${capitalizeFirstLetter(topicId)} Completed`;
    buttonElement.classList.remove('btn-secondary');
    buttonElement.classList.add('btn-primary');
    showToast(`Marked ${capitalizeFirstLetter(topicId)} as incomplete`, 'info');
  } else {
    // Check
    completedTopics.push(topicId);
    setButtonCompleted(buttonElement);
    showToast(`Topic Completed: ${capitalizeFirstLetter(topicId)}!`, 'success');
  }

  localStorage.setItem('completedTopics', JSON.stringify(completedTopics));
  updateProgressVisuals();
}

function setButtonCompleted(btn) {
  btn.innerHTML = '✔ Section Completed';
  btn.classList.remove('btn-primary');
  btn.classList.add('btn-secondary');
}

function updateProgressVisuals() {
  const total = totalTopicsList.length;
  const current = completedTopics.length;
  const pct = Math.round((current / total) * 100);

  // Update fills
  document.getElementById('progressPercent').innerText = `${pct}%`;
  document.getElementById('overallProgressFill').style.width = `${pct}%`;
  document.getElementById('completedSectionsCount').innerText = current;

  // Sidebar indicators styling
  totalTopicsList.forEach(topic => {
    const navLink = document.querySelector(`.nav-link[data-section="${topic}"]`);
    if (navLink) {
      if (completedTopics.includes(topic)) {
        navLink.style.borderRight = '4px solid var(--success)';
      } else {
        navLink.style.borderRight = 'none';
      }
    }
  });
}

function capitalizeFirstLetter(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ==========================================================================
   TOAST NOTIFICATION ENGINE
   ========================================================================== */

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = 'ℹ️';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '❌';

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  // Remove toast after duration
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

/* ==========================================================================
   ACCORDION TRICKS
   ========================================================================== */

function initAccordions() {
  const headers = document.querySelectorAll('.accordion-header');
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      item.classList.toggle('active');
    });
  });
}

/* ==========================================================================
   JVM TERMINAL SIMULATOR
   ========================================================================== */

function simulateCode(section) {
  const consoleEl = document.getElementById(`console${capitalizeFirstLetter(section)}`);
  if (!consoleEl) return;

  const outputSpan = consoleEl.querySelector('.console-output');
  outputSpan.innerHTML = 'Compiling and Running...';

  // Perform custom outputs matching inputs
  setTimeout(() => {
    let resultText = '';
    if (section === 'arithmetic') {
      const a = Number(document.getElementById('arithmeticA').value);
      const b = Number(document.getElementById('arithmeticB').value);
      const op = document.querySelector('[data-op].active').dataset.op;
      let val = 0;
      if (op === '+') val = a + b;
      else if (op === '-') val = a - b;
      else if (op === '*') val = a * b;
      else if (op === '/') {
        if (b === 0) {
          outputSpan.innerHTML = '<span class="text-error">Exception in thread "main" java.lang.ArithmeticException: / by zero</span>';
          return;
        }
        val = Math.trunc(a / b); // Java int division
      }
      else if (op === '%') {
        if (b === 0) {
          outputSpan.innerHTML = '<span class="text-error">Exception in thread "main" java.lang.ArithmeticException: / by zero</span>';
          return;
        }
        val = a % b;
      }
      resultText = `Result: ${val}`;
    }
    
    else if (section === 'unary') {
      const x = Number(document.getElementById('unaryVal').value);
      const op = document.getElementById('codeUnaryOp').innerText;
      let outputVal = x;
      let finalVal = x;
      if (op === 'x++') { outputVal = x; finalVal = x + 1; }
      else if (op === '++x') { outputVal = x + 1; finalVal = x + 1; }
      else if (op === 'x--') { outputVal = x; finalVal = x - 1; }
      else if (op === '--x') { outputVal = x - 1; finalVal = x - 1; }
      else if (op === '-x') { outputVal = -x; finalVal = x; }

      resultText = `Result: ${outputVal}\nFinal x: ${finalVal}`;
    }

    else if (section === 'assignment') {
      const a = Number(document.getElementById('assignInit').value);
      const b = Number(document.getElementById('assignVal').value);
      const op = document.getElementById('codeAssignOp').innerText;
      let finalA = a;
      if (op === '=') finalA = b;
      else if (op === '+=') finalA = a + b;
      else if (op === '-=') finalA = a - b;
      else if (op === '*=') finalA = a * b;
      else if (op === '/=') finalA = Math.trunc(a / b);
      else if (op === '%=') finalA = a % b;

      resultText = `a: ${finalA}`;
    }

    else if (section === 'relational') {
      const a = Number(document.getElementById('relationalA').value);
      const b = Number(document.getElementById('relationalB').value);
      const op = document.getElementById('codeRelOp').innerText;
      let match = false;
      if (op === '>') match = a > b;
      else if (op === '<') match = a < b;
      else if (op === '>=') match = a >= b;
      else if (op === '<=') match = a <= b;
      else if (op === '==') match = a == b;
      else if (op === '!=') match = a != b;

      resultText = `${match}`;
    }

    else if (section === 'logical') {
      const a = document.getElementById('logicalCondA').checked;
      const b = document.getElementById('logicalCondB').checked;
      const op = document.getElementById('codeLogOp').innerText;
      let match = false;
      if (op === '&&') match = a && b;
      else if (op === '||') match = a || b;
      else if (op === '!') match = !a;

      resultText = `${match}`;
    }

    else if (section === 'bitwise') {
      const a = Math.trunc(Number(document.getElementById('bitwiseA').value));
      const b = Math.trunc(Number(document.getElementById('bitwiseB').value));
      const op = document.getElementById('codeBitOp').innerText;
      let res = 0;
      if (op === '&') res = a & b;
      else if (op === '|') res = a | b;
      else if (op === '^') res = a ^ b;
      else if (op === '~') res = ~a;

      resultText = `${res}`;
    }

    else if (section === 'shift') {
      const a = Math.trunc(Number(document.getElementById('shiftA').value));
      const val = Math.trunc(Number(document.getElementById('shiftVal').value));
      const op = document.getElementById('codeShiftOp').innerText;
      let res = 0;
      if (op === '<<') res = a << val;
      else if (op === '>>') res = a >> val;
      else if (op === '>>>') res = a >>> val;

      resultText = `${res}`;
    }

    else if (section === 'ternary') {
      const age = Number(document.getElementById('ternaryAge').value);
      resultText = age >= 18 ? 'Eligible' : 'Not Eligible';
    }

    outputSpan.innerText = resultText;
    showToast('Code executed successfully!', 'success');
  }, 600);
}

/* ==========================================================================
   ARITHMETIC SIMULATOR LOGIC
   ========================================================================== */

function runArithmetic(op) {
  // Update UI active buttons
  document.querySelectorAll('[data-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.op === op) btn.classList.add('active');
  });

  const a = Number(document.getElementById('arithmeticA').value);
  const b = Number(document.getElementById('arithmeticB').value);
  
  // Update live values in graphics
  const visualA = document.getElementById('visualA');
  const visualB = document.getElementById('visualB');
  const visualOp = document.getElementById('visualOp');
  const visualResult = document.getElementById('visualResult');
  const stepsPanel = document.getElementById('arithmeticSteps');

  visualA.innerText = a;
  visualB.innerText = b;
  visualOp.innerText = op;

  // Perform Math
  let result = 0;
  let workDesc = '';

  if (op === '+') {
    result = a + b;
    workDesc = `Standard algebraic addition: ${a} + ${b} = ${result}`;
  } else if (op === '-') {
    result = a - b;
    workDesc = `Standard algebraic subtraction: ${a} - ${b} = ${result}`;
  } else if (op === '*') {
    result = a * b;
    workDesc = `Multiplication: ${a} × ${b} = ${result}`;
  } else if (op === '/') {
    if (b === 0) {
      visualResult.innerText = 'Err';
      visualResult.className = 'number-block result-block text-error';
      stepsPanel.innerHTML = '<span class="text-error"><strong>Error:</strong> Division by zero is mathematically undefined. In Java, this throws an <code>ArithmeticException</code>.</span>';
      return;
    }
    // Java Int division vs Floating point division demonstration
    const floatRes = a / b;
    const intRes = Math.trunc(floatRes);
    result = intRes;
    workDesc = `<strong>Quotient (Integer Division):</strong> ${a} / ${b} = ${intRes}<br>
               <em>Note:</em> The exact mathematical result is ${floatRes}. In Java, because integers discard decimal fractions, the fractional part is truncated.`;
  } else if (op === '%') {
    if (b === 0) {
      visualResult.innerText = 'Err';
      visualResult.className = 'number-block result-block text-error';
      stepsPanel.innerHTML = '<span class="text-error"><strong>Error:</strong> Modulus by zero throws an <code>ArithmeticException</code> in Java.</span>';
      return;
    }
    result = a % b;
    const quotient = Math.trunc(a / b);
    workDesc = `<strong>Remainder (Modulus):</strong> ${a} % ${b} = ${result}<br>
               <em>Explanation:</em> ${a} = (${b} × ${quotient}) + <strong>${result}</strong>. The modulus returns the remainder left over.`;
  }

  visualResult.innerText = result;
  visualResult.className = 'number-block result-block pop-anim';
  stepsPanel.innerHTML = `<strong>Step-by-Step Working:</strong><br>${workDesc}`;

  // Update Java snippet values
  document.getElementById('codeArithA').innerText = a;
  document.getElementById('codeArithB').innerText = b;
  document.getElementById('codeArithOp').innerText = op;

  // Add micro transition trigger
  visualResult.style.animation = 'none';
  visualResult.offsetHeight; // Trigger reflow
  visualResult.style.animation = null;
}

// Listeners to update arithmetic inputs in real time
document.getElementById('arithmeticA').addEventListener('input', () => {
  const op = document.querySelector('[data-op].active').dataset.op;
  runArithmetic(op);
});
document.getElementById('arithmeticB').addEventListener('input', () => {
  const op = document.querySelector('[data-op].active').dataset.op;
  runArithmetic(op);
});

/* ==========================================================================
   UNARY SIMULATOR LOGIC
   ========================================================================== */

function runUnary(action) {
  const inputEl = document.getElementById('unaryVal');
  let x = Number(inputEl.value);

  const origValEl = document.getElementById('unaryOrigVal');
  const resultValEl = document.getElementById('unaryResultVal');
  const stepsPanel = document.getElementById('unarySteps');
  const codeOp = document.getElementById('codeUnaryOp');

  origValEl.innerText = x;
  let returnedVal = x;
  let finalVal = x;
  let desc = '';

  if (action === 'post-inc') {
    codeOp.innerText = 'x++';
    returnedVal = x;
    finalVal = x + 1;
    desc = `<strong>Postfix Increment (x++):</strong> The statement evaluates/returns the original value (<code>${returnedVal}</code>), and increments the variable to <code>${finalVal}</code> in memory afterwards.`;
  } else if (action === 'pre-inc') {
    codeOp.innerText = '++x';
    finalVal = x + 1;
    returnedVal = finalVal;
    desc = `<strong>Prefix Increment (++x):</strong> The variable is incremented immediately to <code>${finalVal}</code>, and the statement returns this new value (<code>${returnedVal}</code>).`;
  } else if (action === 'post-dec') {
    codeOp.innerText = 'x--';
    returnedVal = x;
    finalVal = x - 1;
    desc = `<strong>Postfix Decrement (x--):</strong> Returns the original value (<code>${returnedVal}</code>), then decrements the variable to <code>${finalVal}</code> in memory.`;
  } else if (action === 'pre-dec') {
    codeOp.innerText = '--x';
    finalVal = x - 1;
    returnedVal = finalVal;
    desc = `<strong>Prefix Decrement (--x):</strong> Decrements the variable immediately to <code>${finalVal}</code>, and returns the new value (<code>${returnedVal}</code>).`;
  } else if (action === 'negate') {
    codeOp.innerText = '-x';
    returnedVal = -x;
    finalVal = x; // Doesn't change variable state in memory
    desc = `<strong>Unary Minus (-x):</strong> Negates the variable mathematically. The variable value in memory remains unchanged (<code>${x}</code>), but the expression evaluates to <code>${returnedVal}</code>.`;
  }

  resultValEl.innerText = returnedVal;
  stepsPanel.innerHTML = `<strong>Evaluation Details:</strong><br>${desc}<br><em>Variable value in memory after:</em> ${finalVal}`;
  
  // Highlight transition effect
  resultValEl.classList.add('pop-anim');
  setTimeout(() => resultValEl.classList.remove('pop-anim'), 400);

  // Update Java snippet
  document.getElementById('codeUnaryVal').innerText = x;
}

/* ==========================================================================
   ASSIGNMENT SIMULATOR LOGIC
   ========================================================================== */

function runAssignment(op) {
  // Button highlight
  document.querySelectorAll('[data-assign-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.assignOp === op) btn.classList.add('active');
  });

  const a = Number(document.getElementById('assignInit').value);
  const b = Number(document.getElementById('assignVal').value);

  const startEl = document.getElementById('assignFlowA');
  const arrowEl = document.getElementById('assignArrow');
  const endEl = document.getElementById('assignFlowResult');
  const stepsPanel = document.getElementById('assignmentSteps');

  startEl.innerText = `A: ${a}`;
  arrowEl.innerText = `${op} ${b}`;

  let finalA = a;
  let exprStr = '';

  if (op === '=') {
    finalA = b;
    exprStr = `A = ${b} ➡️ A evaluates to ${finalA}`;
  } else if (op === '+=') {
    finalA = a + b;
    exprStr = `A = A + B ➡️ A = ${a} + ${b} ➡️ ${finalA}`;
  } else if (op === '-=') {
    finalA = a - b;
    exprStr = `A = A - B ➡️ A = ${a} - ${b} ➡️ ${finalA}`;
  } else if (op === '*=') {
    finalA = a * b;
    exprStr = `A = A * B ➡️ A = ${a} × ${b} ➡️ ${finalA}`;
  } else if (op === '/=') {
    if (b === 0) {
      endEl.innerText = 'Err';
      endEl.style.color = 'var(--error)';
      stepsPanel.innerHTML = '<span class="text-error">Division by zero error! Throws an ArithmeticException.</span>';
      return;
    }
    finalA = Math.trunc(a / b);
    exprStr = `A = A / B (Int Division) ➡️ A = ${a} / ${b} ➡️ ${finalA}`;
  } else if (op === '%=') {
    if (b === 0) {
      endEl.innerText = 'Err';
      endEl.style.color = 'var(--error)';
      stepsPanel.innerHTML = '<span class="text-error">Modulus by zero error!</span>';
      return;
    }
    finalA = a % b;
    exprStr = `A = A % B (Remainder) ➡️ A = ${a} % ${b} ➡️ ${finalA}`;
  }

  endEl.innerText = `A ends up: ${finalA}`;
  endEl.style.color = 'var(--success)';
  stepsPanel.innerHTML = `<strong>Equivalent Math Expression:</strong><br>${exprStr}`;

  // Snippet
  document.getElementById('codeAssignInit').innerText = a;
  document.getElementById('codeAssignVal').innerText = b;
  document.getElementById('codeAssignOp').innerText = op;
}

// Input listeners for assignment
document.getElementById('assignInit').addEventListener('input', () => {
  const op = document.querySelector('[data-assign-op].active').dataset.assignOp;
  runAssignment(op);
});
document.getElementById('assignVal').addEventListener('input', () => {
  const op = document.querySelector('[data-assign-op].active').dataset.assignOp;
  runAssignment(op);
});

/* ==========================================================================
   RELATIONAL SIMULATOR LOGIC
   ========================================================================== */

function runRelational(op) {
  document.querySelectorAll('[data-rel-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.relOp === op) btn.classList.add('active');
  });

  const a = Number(document.getElementById('relationalA').value);
  const b = Number(document.getElementById('relationalB').value);

  const visualValA = document.getElementById('relVisualValA');
  const visualValB = document.getElementById('relVisualValB');
  const visualSign = document.getElementById('relVisualSign');
  const badge = document.getElementById('relVisualBadge');
  const stepsPanel = document.getElementById('relationalSteps');

  visualValA.innerText = a;
  visualValB.innerText = b;
  visualSign.innerText = op;

  let outcome = false;
  let wordDesc = '';

  if (op === '>') { outcome = a > b; wordDesc = `${a} is greater than ${b}.`; }
  else if (op === '<') { outcome = a < b; wordDesc = `${a} is less than ${b}.`; }
  else if (op === '>=') { outcome = a >= b; wordDesc = `${a} is greater than or equal to ${b}.`; }
  else if (op === '<=') { outcome = a <= b; wordDesc = `${a} is less than or equal to ${b}.`; }
  else if (op === '==') { outcome = a == b; wordDesc = `${a} is equal to ${b}.`; }
  else if (op === '!=') { outcome = a != b; wordDesc = `${a} is not equal to ${b}.`; }

  if (outcome) {
    badge.innerText = 'TRUE';
    badge.className = 'rel-badge true-glow';
    stepsPanel.innerHTML = `<strong>Logical Statement:</strong><br>The comparison ${wordDesc} This statement is <strong>true</strong>.`;
  } else {
    badge.innerText = 'FALSE';
    badge.className = 'rel-badge false-glow';
    stepsPanel.innerHTML = `<strong>Logical Statement:</strong><br>The comparison ${wordDesc} This statement is <strong>false</strong>.`;
  }

  // Snippet
  document.getElementById('codeRelA').innerText = a;
  document.getElementById('codeRelB').innerText = b;
  document.getElementById('codeRelOp').innerText = op;
}

document.getElementById('relationalA').addEventListener('input', () => {
  const op = document.querySelector('[data-rel-op].active').dataset.relOp;
  runRelational(op);
});
document.getElementById('relationalB').addEventListener('input', () => {
  const op = document.querySelector('[data-rel-op].active').dataset.relOp;
  runRelational(op);
});

/* ==========================================================================
   LOGICAL SIMULATOR LOGIC
   ========================================================================== */

let currentLogicalOp = '&&';

function changeLogicalOp(op) {
  currentLogicalOp = op;
  document.querySelectorAll('[data-log-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.logOp === op) btn.classList.add('active');
  });

  // Toggle second condition checkbox visual since NOT only takes 1 argument
  const condB = document.getElementById('logicalCondB');
  if (op === '!') {
    condB.parentElement.style.opacity = '0.3';
    condB.disabled = true;
    document.getElementById('tableOpHeader').innerText = '!A';
  } else {
    condB.parentElement.style.opacity = '1';
    condB.disabled = false;
    document.getElementById('tableOpHeader').innerText = `A ${op} B`;
  }

  runLogical();
}

function runLogical() {
  const a = document.getElementById('logicalCondA').checked;
  const b = document.getElementById('logicalCondB').checked;

  const wireA = document.getElementById('wireA');
  const wireB = document.getElementById('wireB');
  const gateName = document.getElementById('gateName');
  const wireOut = document.getElementById('wireOut');
  
  // Evaluate
  let out = false;
  if (currentLogicalOp === '&&') {
    out = a && b;
    gateName.innerText = 'AND';
    wireB.style.opacity = '1';
  } else if (currentLogicalOp === '||') {
    out = a || b;
    gateName.innerText = 'OR';
    wireB.style.opacity = '1';
  } else if (currentLogicalOp === '!') {
    out = !a;
    gateName.innerText = 'NOT';
    wireB.style.opacity = '0.1';
  }

  // Wires color
  updateWireDisplay(wireA, a);
  updateWireDisplay(wireB, b);
  updateWireDisplay(wireOut, out);

  // Update truth table highlighting
  const rows = document.querySelectorAll('#truthTable tbody tr');
  rows.forEach(row => row.classList.remove('current-truth-row'));

  let searchRow = '';
  if (currentLogicalOp === '!') {
    searchRow = a ? '10' : '00';
    // Dynamically update truth table data cells for NOT operator
    rows[0].cells[2].innerText = 'T';
    rows[1].cells[2].innerText = 'T';
    rows[2].cells[2].innerText = 'F';
    rows[3].cells[2].innerText = 'F';
  } else {
    searchRow = (a ? '1' : '0') + (b ? '1' : '0');
    // Restore logic gate truth cell lists
    rows[0].cells[2].innerText = 'F';
    rows[1].cells[2].innerText = currentLogicalOp === '&&' ? 'F' : 'T';
    rows[2].cells[2].innerText = currentLogicalOp === '&&' ? 'F' : 'T';
    rows[3].cells[2].innerText = 'T';
  }

  const activeRow = Array.from(rows).find(row => row.dataset.row === searchRow || (currentLogicalOp === '!' && row.dataset.row.charAt(0) === searchRow.charAt(0)));
  if (activeRow) activeRow.classList.add('current-truth-row');

  // Snippet
  document.getElementById('codeLogA').innerText = a;
  document.getElementById('codeLogB').innerText = b;
  document.getElementById('codeLogOp').innerText = currentLogicalOp;
}

function updateWireDisplay(el, state) {
  const valSpan = el.querySelector('.wire-val');
  if (state) {
    valSpan.innerText = 'TRUE';
    el.style.borderColor = 'var(--success)';
    el.style.color = 'var(--success)';
    el.style.backgroundColor = 'var(--success-glow)';
  } else {
    valSpan.innerText = 'FALSE';
    el.style.borderColor = 'var(--error)';
    el.style.color = 'var(--error)';
    el.style.backgroundColor = 'var(--error-glow)';
  }
}

/* ==========================================================================
   BITWISE SIMULATOR LOGIC
   ========================================================================== */

function runBitwise(op) {
  document.querySelectorAll('[data-bit-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.bitOp === op) btn.classList.add('active');
  });

  const bInput = document.getElementById('bitwiseB');
  if (op === '~') {
    bInput.parentElement.style.opacity = '0.3';
    bInput.disabled = true;
  } else {
    bInput.parentElement.style.opacity = '1';
    bInput.disabled = false;
  }

  const a = Math.trunc(Number(document.getElementById('bitwiseA').value)) || 0;
  const b = Math.trunc(Number(document.getElementById('bitwiseB').value)) || 0;

  const grid = document.getElementById('bitwiseBinaryGrid');
  grid.innerHTML = ''; // Clear columns

  // Convert A and B to 8-bit binary
  const aBin = get8BitBinary(a);
  const bBin = get8BitBinary(b);

  let result = 0;
  if (op === '&') result = a & b;
  else if (op === '|') result = a | b;
  else if (op === '^') result = a ^ b;
  else if (op === '~') result = ~a;

  // Mask results to 8-bit representation
  const resBin = get8BitBinary(result & 0xFF);

  // Render columns
  for (let i = 0; i < 8; i++) {
    const colIndex = 7 - i;
    const colDiv = document.createElement('div');
    colDiv.className = 'bit-column';

    // Bit value boxes
    const boxA = document.createElement('div');
    boxA.className = 'bit-box operand-row';
    boxA.innerText = aBin[i];

    const boxB = document.createElement('div');
    boxB.className = 'bit-box operand-row';
    boxB.innerText = bBin[i];
    if (op === '~') boxB.style.opacity = '0.1';

    const opSymbol = document.createElement('div');
    opSymbol.className = 'bit-box operator-row';
    opSymbol.innerText = op;

    const boxRes = document.createElement('div');
    boxRes.className = 'bit-box result-row';
    boxRes.innerText = resBin[i];

    // Highlight bits that are matching / active
    if (op === '&' && aBin[i] === '1' && bBin[i] === '1') boxRes.classList.add('highlighted');
    if (op === '|' && (aBin[i] === '1' || bBin[i] === '1')) boxRes.classList.add('highlighted');
    if (op === '^' && aBin[i] !== bBin[i]) boxRes.classList.add('highlighted');
    if (op === '~' && aBin[i] === '0') boxRes.classList.add('highlighted');

    const colLbl = document.createElement('div');
    colLbl.className = 'bit-col-index';
    colLbl.innerText = `2^${colIndex}`;

    colDiv.appendChild(boxA);
    colDiv.appendChild(boxB);
    colDiv.appendChild(opSymbol);
    colDiv.appendChild(boxRes);
    colDiv.appendChild(colLbl);

    grid.appendChild(colDiv);
  }

  // Update working explanation text
  document.getElementById('bitDecOut').innerText = `${result} (Binary: ${result.toString(2)})`;

  // Snippet update
  document.getElementById('codeBitA').innerText = a;
  document.getElementById('codeBitB').innerText = b;
  document.getElementById('codeBitOp').innerText = op;
}

function get8BitBinary(num) {
  let str = (num >>> 0).toString(2);
  while (str.length < 8) {
    str = '0' + str;
  }
  return str.slice(-8); // Slice last 8
}

document.getElementById('bitwiseA').addEventListener('input', () => {
  const op = document.querySelector('[data-bit-op].active').dataset.bitOp;
  runBitwise(op);
});
document.getElementById('bitwiseB').addEventListener('input', () => {
  const op = document.querySelector('[data-bit-op].active').dataset.bitOp;
  runBitwise(op);
});

/* ==========================================================================
   SHIFT OPERATORS LOGIC
   ========================================================================== */

function runShift(op) {
  document.querySelectorAll('[data-shift-op]').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.shiftOp === op) btn.classList.add('active');
  });

  const aVal = Math.trunc(Number(document.getElementById('shiftA').value)) || 0;
  const shiftVal = Math.trunc(Number(document.getElementById('shiftVal').value)) || 0;

  const visualGrid = document.getElementById('shiftVisualGrid');
  visualGrid.innerHTML = '';

  const aBin = get8BitBinary(aVal);
  
  let result = 0;
  if (op === '<<') result = aVal << shiftVal;
  else if (op === '>>') result = aVal >> shiftVal;
  else if (op === '>>>') result = aVal >>> shiftVal;

  const resBin = get8BitBinary(result);

  // Initial Bit Row
  const rowBefore = document.createElement('div');
  rowBefore.className = 'shift-grid-row-container';
  const labelBefore = document.createElement('div');
  labelBefore.className = 'shift-grid-row-label';
  labelBefore.innerText = `Binary state of A (${aVal})`;
  rowBefore.appendChild(labelBefore);

  const bitsBefore = document.createElement('div');
  bitsBefore.className = 'shift-grid-row';
  for (let i = 0; i < 8; i++) {
    const box = document.createElement('div');
    box.className = 'bit-box';
    box.innerText = aBin[i];
    bitsBefore.appendChild(box);
  }
  rowBefore.appendChild(bitsBefore);

  // Result Bit Row
  const rowAfter = document.createElement('div');
  rowAfter.className = 'shift-grid-row-container mt-1';
  const labelAfter = document.createElement('div');
  labelAfter.className = 'shift-grid-row-label';
  labelAfter.innerText = `Shifted Result (${result})`;
  rowAfter.appendChild(labelAfter);

  const bitsAfter = document.createElement('div');
  bitsAfter.className = 'shift-grid-row';
  
  for (let i = 0; i < 8; i++) {
    const box = document.createElement('div');
    box.className = 'bit-box';
    box.innerText = resBin[i];
    
    // Highlight padded zeros or shifted items
    if (op === '<<' && i >= 8 - shiftVal) {
      box.classList.add('shifted-in'); // New zero bits pushed from right
    } else if ((op === '>>' || op === '>>>') && i < shiftVal) {
      box.classList.add('shifted-in'); // New bits pushed from left
    }
    bitsAfter.appendChild(box);
  }
  rowAfter.appendChild(bitsAfter);

  visualGrid.appendChild(rowBefore);
  visualGrid.appendChild(rowAfter);

  // Working text
  const stepText = document.getElementById('shiftSteps');
  let logicDesc = '';
  if (op === '<<') {
    logicDesc = `<strong>Left Shift (<<):</strong> Shifted left by ${shiftVal} digits. Corresponds to ${aVal} × 2^${shiftVal} = ${result}. Empty slots are filled with 0.`;
  } else if (op === '>>') {
    logicDesc = `<strong>Signed Right Shift (>>):</strong> Shifted right by ${shiftVal} digits. Corresponds to ${aVal} / 2^${shiftVal} = ${result} (integer division). Keeps original sign bit.`;
  } else if (op === '>>>') {
    logicDesc = `<strong>Unsigned Right Shift (>>>):</strong> Shifted right by ${shiftVal} digits. Fills empty leftmost slots with 0, regardless of original sign.`;
  }
  stepText.innerHTML = logicDesc;

  // Code Snippet
  document.getElementById('codeShiftA').innerText = aVal;
  document.getElementById('codeShiftVal').innerText = shiftVal;
  document.getElementById('codeShiftOp').innerText = op;
}

document.getElementById('shiftA').addEventListener('input', () => {
  const op = document.querySelector('[data-shift-op].active').dataset.shiftOp;
  runShift(op);
});
document.getElementById('shiftVal').addEventListener('input', () => {
  const op = document.querySelector('[data-shift-op].active').dataset.shiftOp;
  runShift(op);
});

/* ==========================================================================
   TERNARY OPERATOR LOGIC
   ========================================================================== */

function runTernary() {
  const age = Number(document.getElementById('ternaryAge').value) || 0;

  const nodeAge = document.getElementById('nodeAge');
  const nodeTrue = document.getElementById('nodeTrue');
  const nodeFalse = document.getElementById('nodeFalse');
  const stepText = document.getElementById('ternarySteps');

  nodeAge.innerText = `Age: ${age}`;

  if (age >= 18) {
    nodeTrue.classList.add('active-green');
    nodeFalse.classList.remove('active-green');
    stepText.innerHTML = `<strong>Ternary Evaluation:</strong><br>(<code>${age} >= 18</code>) is <strong>True</strong>. Evaluating left branch ➡️ <code>"Eligible"</code>`;
  } else {
    nodeFalse.classList.add('active-green');
    nodeTrue.classList.remove('active-green');
    stepText.innerHTML = `<strong>Ternary Evaluation:</strong><br>(<code>${age} >= 18</code>) is <strong>False</strong>. Evaluating right branch ➡️ <code>"Not Eligible"</code>`;
  }

  // Snippet
  document.getElementById('codeTernaryAge').innerText = age;
}

document.getElementById('ternaryAge').addEventListener('input', runTernary);

/* ==========================================================================
   EXPRESSION EVALUATOR SIMULATOR & PRECEDENCE PARSER
   ========================================================================== */

function simulateExpression() {
  const inputExpr = document.getElementById('exprInput').value;
  const stepsContainer = document.getElementById('exprStepsContainer');
  const resultDisplay = document.getElementById('exprResultDisplay');

  stepsContainer.innerHTML = '';

  // Minimal safe custom expression parser for precedence visualization
  // Validates basic operators +, -, *, /, % and digits
  const safeRegex = /^[0-9+\-*/%()\s]+$/;
  if (!safeRegex.test(inputExpr)) {
    resultDisplay.innerHTML = '<span class="text-error">Invalid characters! Use numbers and +, -, *, /, % operators.</span>';
    return;
  }

  try {
    // Process step-by-step
    let tokens = inputExpr.match(/(\d+|\+|-|\*|\/|%|\(|\))/g);
    if (!tokens) {
      resultDisplay.innerHTML = '<span class="text-error">Empty expression!</span>';
      return;
    }

    let stepIndex = 1;
    let limitLoops = 0;

    // Helper to print step state
    function recordStep(description, leftTokens, middleHighlight, rightTokens) {
      const card = document.createElement('div');
      card.className = 'step-card';
      
      const stepNum = document.createElement('span');
      stepNum.className = 'step-num';
      stepNum.innerText = `Step ${stepIndex++}: `;
      card.appendChild(stepNum);

      const descNode = document.createElement('span');
      descNode.innerHTML = description;
      card.appendChild(descNode);

      const mathDiv = document.createElement('div');
      mathDiv.className = 'step-math';
      
      const leftPart = leftTokens.join(' ');
      const hlPart = `<span class="math-hl">${middleHighlight}</span>`;
      const rightPart = rightTokens.join(' ');

      mathDiv.innerHTML = `${leftPart ? leftPart + ' ' : ''}${hlPart}${rightPart ? ' ' + rightPart : ''}`;
      card.appendChild(mathDiv);
      stepsContainer.appendChild(card);
    }

    // Step 1: Pre-process parentheses
    // Basic parser for interactive demo visualization
    while (tokens.includes('*') || tokens.includes('/') || tokens.includes('%')) {
      if (limitLoops++ > 50) break; // Avoid infinite loops

      // Find first occurrence of *, / or %
      let foundIdx = -1;
      let selectedOp = '';
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === '*' || tokens[i] === '/' || tokens[i] === '%') {
          foundIdx = i;
          selectedOp = tokens[i];
          break;
        }
      }

      if (foundIdx !== -1) {
        const valA = Number(tokens[foundIdx - 1]);
        const valB = Number(tokens[foundIdx + 1]);
        let res = 0;
        let word = '';

        if (selectedOp === '*') { res = valA * valB; word = 'Multiplication'; }
        else if (selectedOp === '/') { 
          if (valB === 0) throw new Error('DivideByZero');
          res = Math.trunc(valA / valB); 
          word = 'Integer Division'; 
        }
        else if (selectedOp === '%') { 
          if (valB === 0) throw new Error('ModulusByZero');
          res = valA % valB; 
          word = 'Modulus (Remainder)'; 
        }

        // Record
        const leftSide = tokens.slice(0, foundIdx - 1);
        const rightSide = tokens.slice(foundIdx + 2);
        recordStep(
          `Evaluate ${word} first due to higher precedence over addition/subtraction.`,
          leftSide,
          `${valA} ${selectedOp} ${valB}`,
          rightSide
        );

        // Replace tokens
        tokens.splice(foundIdx - 1, 3, res.toString());
      }
    }

    limitLoops = 0;
    // Step 2: Handle Additions and Subtractions
    while (tokens.includes('+') || tokens.includes('-')) {
      if (limitLoops++ > 50) break;

      let foundIdx = -1;
      let selectedOp = '';
      for (let i = 0; i < tokens.length; i++) {
        if (tokens[i] === '+' || tokens[i] === '-') {
          foundIdx = i;
          selectedOp = tokens[i];
          break;
        }
      }

      if (foundIdx !== -1) {
        const valA = Number(tokens[foundIdx - 1]);
        const valB = Number(tokens[foundIdx + 1]);
        let res = 0;
        let word = '';

        if (selectedOp === '+') { res = valA + valB; word = 'Addition'; }
        else if (selectedOp === '-') { res = valA - valB; word = 'Subtraction'; }

        const leftSide = tokens.slice(0, foundIdx - 1);
        const rightSide = tokens.slice(foundIdx + 2);
        recordStep(
          `Evaluate ${word} (Left-to-Right Associativity).`,
          leftSide,
          `${valA} ${selectedOp} ${valB}`,
          rightSide
        );

        tokens.splice(foundIdx - 1, 3, res.toString());
      }
    }

    resultDisplay.innerHTML = `Result: <span class="val-highlight">${tokens[0]}</span>`;
    showToast('Expression evaluated successfully!', 'success');

  } catch (err) {
    if (err.message === 'DivideByZero') {
      resultDisplay.innerHTML = '<span class="text-error">Arithmetic Error: Division by zero!</span>';
    } else if (err.message === 'ModulusByZero') {
      resultDisplay.innerHTML = '<span class="text-error">Arithmetic Error: Modulus by zero!</span>';
    } else {
      resultDisplay.innerHTML = '<span class="text-error">Evaluation Error. Check parenthesis matching.</span>';
    }
  }
}

/* ==========================================================================
   PRACTICE SECTION ANSWER VERIFICATION
   ========================================================================== */

function checkPracticeAns(qId, selectedAns) {
  const card = document.querySelector(`.practice-card[data-q="${qId}"]`);
  const buttons = card.querySelectorAll('.btn-option');
  const fb = card.querySelector('.practice-feedback');

  buttons.forEach(btn => {
    btn.disabled = true; // Lock choice
    btn.classList.remove('correct', 'wrong');
  });

  fb.classList.remove('hidden', 'correct-bg', 'wrong-bg');

  if (qId === 1) {
    if (selectedAns === '6') {
      fb.innerText = 'Correct! ++x is a prefix increment. x is incremented to 6 first, and then the statement returns 6.';
      fb.classList.add('correct-bg');
      setOptionColor(buttons, 'B', true);
    } else {
      fb.innerText = 'Incorrect. ++x increments first in memory and then outputs the incremented value (6).';
      fb.classList.add('wrong-bg');
      setOptionColor(buttons, 'B', true);
    }
  }

  else if (qId === 2) {
    if (selectedAns === '3') {
      fb.innerText = 'Correct! In Java, dividing two integers yields an integer quotient, discarding the remainder fraction (.333).';
      fb.classList.add('correct-bg');
      setOptionColor(buttons, 'A', true);
    } else {
      fb.innerText = 'Incorrect. Integer division in Java truncates fractional decimals. 10 / 3 evaluates to 3.';
      fb.classList.add('wrong-bg');
      setOptionColor(buttons, 'A', true);
    }
  }

  else if (qId === 3) {
    if (selectedAns === 'true') {
      fb.innerText = 'Correct! Due to short-circuit evaluation of logical AND (&&), because f is false, the second statement (t = false) is skipped entirely. t remains true.';
      fb.classList.add('correct-bg');
      setOptionColor(buttons, 'A', true);
    } else {
      fb.innerText = 'Incorrect. The first term is false. Short-circuiting prevents the second term from running, so t remains true.';
      fb.classList.add('wrong-bg');
      setOptionColor(buttons, 'A', true);
    }
  }
}

function setOptionColor(buttons, optionLabel, isCorrect) {
  buttons.forEach(btn => {
    if (btn.innerText.startsWith(optionLabel)) {
      btn.className = isCorrect ? 'btn-option correct' : 'btn-option wrong';
    }
  });
}

/* ==========================================================================
   QUIZ LOGIC & MCQS DATA
   ========================================================================== */

const quizQuestions = [
  {
    q: 'Which of the following operators has the highest precedence hierarchy in Java?',
    opts: ['+', '*', '++', '&&'],
    ans: 2, // ++ (Unary)
    exp: 'Unary operators (like ++, --, !) have higher precedence than multiplicative (*), additive (+), and logical (&&) operators.'
  },
  {
    q: 'What is the exact outcome of evaluating: System.out.println(15 / 6)?',
    opts: ['2.5', '2', '3', 'throws ArithmeticException'],
    ans: 1, // 2
    exp: 'Both operands are integers, so Java performs integer division. The mathematical result of 2.5 is truncated to 2.'
  },
  {
    q: 'What is the output of the code snippet:\nint x = 5; System.out.println(x++ + ++x);',
    opts: ['10', '11', '12', '13'],
    ans: 2, // 12
    exp: 'x++ returns 5, then increments to 6. Next, ++x increments to 7 and returns 7. Sum: 5 + 7 = 12.'
  },
  {
    q: 'What is the compilation outcome of:\nshort s = 10; s += 5.5;',
    opts: ['Compilation Error (possible loss of precision)', 'Compiles and s becomes 15', 'Compiles and s becomes 15.5', 'Fails at runtime'],
    ans: 1, // Compiles and s becomes 15
    exp: 'Compound assignment operators perform implicit casting. s += 5.5 translates to s = (short)(s + 5.5), which compiles successfully.'
  },
  {
    q: 'What will be printed by the statements:\nboolean val = false && (10 / 0 == 0); System.out.println(val);',
    opts: ['false', 'true', 'throws ArithmeticException', 'Compilation Error'],
    ans: 0, // false
    exp: 'Because logical AND (&&) is short-circuiting, since the first operand is false, the second operand containing division by zero is skipped.'
  },
  {
    q: 'Which operator is used to perform Unsigned Right Shift in Java?',
    opts: ['>>', '<<', '>>>', '<<<'],
    ans: 2, // >>>
    exp: '>>> is the unsigned right shift operator. It fills empty leftmost spots with zeroes, regardless of the sign of the original number.'
  },
  {
    q: 'What is the value of: 12 & 10 (Bitwise AND)?',
    opts: ['14', '8', '2', '0'],
    ans: 1, // 8
    exp: '12 is 1100 in binary, and 10 is 1010. 1100 & 1010 equals 1000 in binary, which is 8 in decimal.'
  },
  {
    q: 'What is the output of: 10 % -3 in Java?',
    opts: ['1', '-1', '3', '-3'],
    ans: 0, // 1
    exp: 'In Java, the sign of the result of the modulus operator (%) is always determined by the sign of the left operand (the dividend).'
  },
  {
    q: 'What is the resulting type of the expression: (true ? 10.0 : 20)?',
    opts: ['int', 'double', 'float', 'boolean'],
    ans: 1, // double
    exp: 'The ternary operator promotes operands to compatible types. Because 10.0 is double, the int 20 is promoted to double, returning a double.'
  },
  {
    q: 'What is the outcome of evaluating the expression: String s1 = "Java"; String s2 = new String("Java"); System.out.println(s1 == s2);',
    opts: ['true', 'false', 'Compilation Error', 'NullPointerException'],
    ans: 1, // false
    exp: 'The == operator compares object references. s1 points to the pool, while s2 points to the heap. They are different objects, so == is false.'
  },
  {
    q: 'What does the bitwise complement operator ~ do in Java?',
    opts: ['Negates the number sign', 'Reverses the array contents', 'Inverts all 0s to 1s and 1s to 0s', 'Logical inverse'],
    ans: 2, // Inverts bits
    exp: 'The ~ operator is the bitwise NOT. It flips all bits in the binary representation of the integer.'
  },
  {
    q: 'What is the result of shifting a positive integer left by 1 position (x << 1)?',
    opts: ['Divides the number by 2', 'Multiplies the number by 2', 'Subtracts 1', 'No change'],
    ans: 1, // Multiplies by 2
    exp: 'Shifting bit representation left by 1 column multiplies the decimal representation by 2.'
  },
  {
    q: 'If a = 10 and b = 20, what is: boolean c = a > 5 || b++ > 20; value of b after evaluation?',
    opts: ['20', '21', '22', '10'],
    ans: 0, // 20
    exp: 'Due to short-circuiting in ||, because a > 5 is true, the overall OR statement is true and the second block is skipped, leaving b unchanged.'
  },
  {
    q: 'What is printed by: System.out.println("Result: " + 10 + 20);',
    opts: ['Result: 30', 'Result: 1020', 'Compilation Error', 'Result: 10 + 20'],
    ans: 1, // Result: 1020
    exp: 'Evaluation proceeds left-to-right. First, "Result: " + 10 becomes "Result: 10". Then, concatenating 20 yields "Result: 1020".'
  },
  {
    q: 'Which operator is right-associative (evalutes right-to-left) in Java?',
    opts: ['+', '*', '&&', '='],
    ans: 3, // =
    exp: 'Assignment operators (=, +=, etc.) evaluate from right-to-left, allowing chain assignments like x = y = 100.'
  }
];

let quizCurrentIndex = 0;
let quizScore = 0;
let quizAnswersSelected = []; // Track selected indices

function startQuiz() {
  document.getElementById('quizStartScreen').classList.add('hidden');
  document.getElementById('quizPlayScreen').classList.remove('hidden');
  quizCurrentIndex = 0;
  quizScore = 0;
  quizAnswersSelected = new Array(quizQuestions.length).fill(null);
  
  loadQuizQuestion();
  showToast('Good luck! Quiz started.', 'info');
}

function loadQuizQuestion() {
  const qObj = quizQuestions[quizCurrentIndex];
  
  // Progress Bar
  const pct = Math.round((quizCurrentIndex / quizQuestions.length) * 100);
  document.getElementById('quizProgressFill').style.width = `${pct}%`;

  document.getElementById('quizQIndex').innerText = `Question ${quizCurrentIndex + 1} of ${quizQuestions.length}`;
  document.getElementById('quizScoreTracker').innerText = `Score: ${quizScore}`;
  
  // Code snippets in questions formatted properly
  const qBox = document.getElementById('quizQuestionText');
  qBox.innerHTML = qObj.q.replace(/\n/g, '<br>').replace(/code/g, 'code class="java-keyword"');

  const optionsList = document.getElementById('quizOptionsList');
  optionsList.innerHTML = '';

  qObj.opts.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt-btn';
    btn.innerText = opt;

    if (quizAnswersSelected[quizCurrentIndex] === idx) {
      btn.classList.add('selected');
    }

    btn.addEventListener('click', () => {
      selectQuizOption(idx);
    });

    optionsList.appendChild(btn);
  });

  // Toggle footer buttons
  document.getElementById('quizPrevBtn').disabled = quizCurrentIndex === 0;
  
  const nextBtn = document.getElementById('quizNextBtn');
  if (quizCurrentIndex === quizQuestions.length - 1) {
    nextBtn.innerText = 'Submit Quiz';
  } else {
    nextBtn.innerText = 'Next';
  }
}

function selectQuizOption(optIdx) {
  const previousSelected = quizAnswersSelected[quizCurrentIndex];
  quizAnswersSelected[quizCurrentIndex] = optIdx;

  // Visual highlight
  const btns = document.querySelectorAll('.quiz-opt-btn');
  btns.forEach((btn, idx) => {
    btn.classList.remove('selected');
    if (idx === optIdx) btn.classList.add('selected');
  });
}

function nextQuizQuestion() {
  if (quizAnswersSelected[quizCurrentIndex] === null) {
    showToast('Please select an option before moving forward!', 'error');
    return;
  }

  // If last question, evaluate and submit quiz
  if (quizCurrentIndex === quizQuestions.length - 1) {
    submitQuiz();
  } else {
    quizCurrentIndex++;
    loadQuizQuestion();
  }
}

function prevQuizQuestion() {
  if (quizCurrentIndex > 0) {
    quizCurrentIndex--;
    loadQuizQuestion();
  }
}

function submitQuiz() {
  // Calculate Score
  quizScore = 0;
  quizQuestions.forEach((q, idx) => {
    if (quizAnswersSelected[idx] === q.ans) {
      quizScore++;
    }
  });

  const percent = Math.round((quizScore / quizQuestions.length) * 100);

  document.getElementById('quizPlayScreen').classList.add('hidden');
  const endScreen = document.getElementById('quizEndScreen');
  endScreen.classList.remove('hidden');

  document.getElementById('quizFinalScorePercent').innerText = `${percent}%`;
  document.getElementById('quizTotalCorrect').innerText = quizScore;

  const msg = document.getElementById('quizFinalMessage');
  const passFail = document.getElementById('quizPassFailLabel');
  const certBox = document.getElementById('certificateBox');

  if (percent >= 80) {
    msg.innerText = 'Excellent job! You have demonstrated advanced mastery of Java operators and precedence rules.';
    passFail.innerText = 'PASS';
    passFail.className = 'text-success';
    certBox.classList.remove('hidden');
    showToast('Congratulations! You passed the assessment.', 'success');
  } else {
    msg.innerText = 'You scored below the 80% passing grade. Study the operator summaries and try again!';
    passFail.innerText = 'FAIL';
    passFail.className = 'text-error';
    certBox.classList.add('hidden');
    showToast('Quiz incomplete. Passing grade is 80%.', 'error');
  }
}

function restartQuiz() {
  document.getElementById('quizEndScreen').classList.add('hidden');
  document.getElementById('quizStartScreen').classList.remove('hidden');
}
