document.addEventListener('DOMContentLoaded', () => {
    const tabButtons = document.querySelectorAll('button[id^="btn-tab"]');
    const tabs = document.querySelectorAll('.tab');
    const storageKeys = ['lnut-user', 'lnut-proxy', 'gemini-key', 'gemini-proxy'];

    // Tab switching and storage
    tabButtons.forEach(button => button.addEventListener('click', () => {
        tabs.forEach(tab => tab.classList.remove('active'));
        document.getElementById(`tab-${button.id.split('-')[2]}`).classList.add('active');
        storageKeys.forEach(key => localStorage.removeItem(key));
    }));

    storageKeys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value) document.getElementById(key).value = value;
    });

    // Languagenut Client
    document.getElementById('btn-login').addEventListener('click', async () => {
        const { username, password } = {
            username: document.getElementById('lnut-user').value,
            password: document.getElementById('lnut-pass').value
        };
        const proxy = document.getElementById('lnut-proxy').value;
        const base = 'https://api.languagenut.com/'; const url = (proxy ? proxy.trim() : '') + base + '/loginController/attemptLogin';
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const { token } = await response.json();
            localStorage.setItem('token', token);
            document.getElementById('lnut-log').textContent = 'Logged in successfully';
            fetchTasks();
        } catch (error) {
            document.getElementById('lnut-log').textContent = 'Login failed';
        }
    });

    async function fetchTasks() {
        const token = localStorage.getItem('token');
        const url = (proxy ? proxy + 'https://' : '') + 'https://api.languagenut.com/assignmentController/getViewableAll';
        try {
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const tasks = await response.json();
            renderTasks(tasks);
        } catch (error) {
            document.getElementById('lnut-log').textContent = 'Failed to fetch tasks';
        }
    }

    function renderTasks(tasks) {
        const taskList = document.getElementById('task-list');
        taskList.innerHTML = '';
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.innerHTML = `<label><input type="checkbox" class="task-checkbox">${task.description}</label>`;
            taskList.appendChild(li);
        });
        document.getElementById('btn-select-all').addEventListener('click', () => {
            const checkboxes = document.querySelectorAll('.task-checkbox');
            checkboxes.forEach(checkbox => checkbox.checked = true);
        });
    }

    document.getElementById('btn-complete').addEventListener('click', async () => {
        const checkboxes = document.querySelectorAll('.task-checkbox:checked');
        const token = localStorage.getItem('token');
        const delay = parseInt(document.getElementById('delay-slider').value) * 1000;
        const scoreMode = document.getElementById('score-mode').value;
        const scoreMin = parseInt(document.getElementById('score-min').value);
        const scoreMax = parseInt(document.getElementById('score-max').value);
        for (let i = 0; i < checkboxes.length; i++) {
            const task = checkboxes[i].parentNode.textContent.trim();
            await new Promise(resolve => setTimeout(resolve, delay));
            let score;
            if (scoreMode === '100') score = 100;
            else if (scoreMode === 'Fixed %') score = scoreMin;
            else score = Math.floor(Math.random() * (scoreMax - scoreMin + 1)) + scoreMin;
            document.getElementById('lnut-log').textContent = `Completed task ${i + 1} - Score: ${score}`;
            // Simulate or API submission here
        }
    });

    // Bookmarklet Generator
    document.getElementById('btn-copy-bm').addEventListener('click', () => {
        const bmLink = document.getElementById('bm-link');
        const bmScript = `
            (function() {
                const geminiKey = "${document.getElementById('gemini-key').value.replace(/"/g, '\\"')}";
                const geminiProxy = "${document.getElementById('gemini-proxy').value.replace(/"/g, '\\"')}";
                // Your injected logic here
            })();
        `;
        bmLink.href = `javascript:${bmScript}`;
        navigator.clipboard.writeText(bmScript).then(() => {
            document.getElementById('lnut-log').textContent = 'Bookmarklet copied to clipboard';
        }).catch(err => {
            document.getElementById('lnut-log').textContent = 'Failed to copy bookmarklet';
        });
    });

    // Injected Overlay Logic
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.bottom = '10px';
    overlay.style.right = '10px';
    overlay.style.width = '320px';
    overlay.style.maxWidth = '92vw';
    overlay.style.backgroundColor = '#121212';
    overlay.style.color = '#ffffff';
    overlay.style.padding = '12px';
    overlay.style.borderRadius = '8px';
    overlay.style.zIndex = '999999';
    overlay.style.display = 'none';
    overlay.innerHTML = `
        <button id="btn-toggle">Minimize</button>
        <button id="btn-save">Save Page</button>
        <button id="btn-solve">Solve Question</button>
        <textarea id="overlay-text" rows="5" cols="30"></textarea>
        <p id="overlay-response"></p>
    `;
    document.body.appendChild(overlay);

    document.getElementById('btn-toggle').addEventListener('click', () => {
        overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
    });

    document.getElementById('btn-save').addEventListener('click', () => {
        const selection = window.getSelection().toString().trim();
        const paragraphs = Array.from(document.querySelectorAll('main p'))
            .filter(p => p.textContent.trim().length > 20)
            .map(p => p.textContent.trim());
        const textToSave = selection || paragraphs.join('\n');
        const aiStudyMemory = JSON.parse(localStorage.getItem('ai_study_memory')) || [];
        aiStudyMemory.push(textToSave);
        aiStudyMemory.splice(0, aiStudyMemory.length - 6);
        localStorage.setItem('ai_study_memory', JSON.stringify(aiStudyMemory));
        document.getElementById('overlay-text').value = `Saved ${aiStudyMemory.length} items`;
    });

    document.getElementById('btn-solve').addEventListener('click', async () => {
        const textToSubmit = document.querySelector('main').textContent;
        const buttons = Array.from(document.querySelectorAll('main button, main [role="button"]'))
            .map(b => b.textContent.trim());
        const fullText = [...buttons, textToSubmit].join('\n');
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer YOUR_API_KEY',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: {
                    examples: [],
                    examples_are_consecutive: true,
                    text_inputs: [{
                        role: 'text',
                        content: fullText
                    }]
                },
                safety_settings: [],
                max_output_tokens: 512
            })
        });
        const data = await response.json();
        const answer = data.candidates[0].output.content;
        const reason = data.candidates[0].output.safety_signals[0].reason;
        document.getElementById('overlay-response').textContent = `Answer: ${answer}\nReason: ${reason}`;
        const buttonsToHighlight = buttons.filter(b => b.includes(answer));
        buttonsToHighlight.forEach(b => b.style.border = '2px solid #22c55e');
    });
});
