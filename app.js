document.addEventListener('DOMContentLoaded', () => {
    const delaySlider = document.getElementById('delay-slider');
    const delayVal = document.getElementById('delay-val');
    delayVal.textContent = `${delaySlider.value}s`;

    delaySlider.addEventListener('input', () => {
        delayVal.textContent = `${delaySlider.value}s`;
    });
});

document.getElementById('btn-tab-lnut').addEventListener('click', () => {
    document.getElementById('tab-lnut').classList.add('active');
    document.getElementById('tab-ai').classList.remove('active');
});

document.getElementById('btn-tab-ai').addEventListener('click', () => {
    document.getElementById('tab-ai').classList.add('active');
    document.getElementById('tab-lnut').classList.remove('active');
});

document.getElementById('btn-login').addEventListener('click', async () => {
    const username = document.getElementById('lnut-user').value;
    const password = document.getElementById('lnut-pass').value;
    const proxy = document.getElementById('lnut-proxy').value || '';

    // Simulate login (replace with actual API call)
    const response = { token: 'fake-token' };
    localStorage.setItem('token', response.token);

    // Fetch tasks (replace with actual API call)
    const tasks = [
        { id: 1, title: 'Task 1', completed: false },
        { id: 2, title: 'Task 2', completed: false },
        // Add more tasks as needed
    ];

    document.getElementById('task-list').innerHTML = tasks.map(task => `
        <li>
            <input type="checkbox" data-task-id="${task.id}">
            ${task.title}
        </li>
    `).join('');

    // Event listener for selecting all tasks
    document.getElementById('btn-select-all').addEventListener('click', () => {
        const checkboxes = document.querySelectorAll('#task-list input[type="checkbox"]');
        checkboxes.forEach(checkbox => checkbox.checked = true);
    });

    // Event listener for completing tasks
    document.getElementById('btn-complete').addEventListener('click', async () => {
        const checkboxes = document.querySelectorAll('#task-list input[type="checkbox"]:checked');
        let completedCount = 0;

        for (const checkbox of checkboxes) {
            const taskId = checkbox.getAttribute('data-task-id');
            const task = tasks.find(t => t.id == taskId);

            if (task) {
                await new Promise(resolve => setTimeout(resolve, delaySec * 1000));
                const delaySec = Number(document.getElementById('delay-slider').value) || 5;
                console.log(`Waiting ${delaySec}s before next task...`);
                document.getElementById('lnut-log').textContent = `Waiting ${delaySec}s before next task...`;

                // Simulate task completion (replace with actual API call)
                console.log(`Task ${taskId} completed`);
                completedCount++;
            }
        }

        document.getElementById('lnut-log').textContent = `${completedCount} tasks completed`;
    });
});

document.getElementById('bm-link').addEventListener('dragstart', (event) => {
    const bookmarklet = generateBookmarklet();
    event.dataTransfer.setData('text/plain', bookmarklet);
});

document.getElementById('btn-copy-bm').addEventListener('click', () => {
    const bookmarklet = generateBookmarklet();
    navigator.clipboard.writeText(bookmarklet).then(() => {
        alert('Bookmarklet copied to clipboard!');
    });
});

function generateBookmarklet() {
    const geminiKey = document.getElementById('gemini-key').value;
    const geminiProxy = document.getElementById('gemini-proxy').value || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    return `javascript:(function(){var k="${geminiKey}", p="${geminiProxy}";function fetch(url, options){return fetch(url, options).then(response=>response.json());}async function run(){try{var tasks=await fetch("assignmentController/getViewableAll");tasks=tasks.map(task=>task.id);for(var taskId of tasks){await new Promise(resolve=>setTimeout(resolve, delaySec*1000));var delaySec=Number(document.getElementById('delay-slider').value)||5;console.log("Waiting "+delaySec+"s before next task...");document.getElementById('lnut-log').textContent="Waiting "+delaySec+"s before next task...";var response=await fetch("https://api.languagenut.com/loginController/attemptLogin",{"method":"POST","headers":{"Content-Type":"application/json"},"body":JSON.stringify({username:k,password:p})});var token=response.token;localStorage.setItem("token",token);var response=await fetch("assignmentController/getViewableAll");tasks=response.data;for(var task of tasks){if(task.completed){continue;}await new Promise(resolve=>setTimeout(resolve, delaySec*1000));var delaySec=Number(document.getElementById('delay-slider').value)||5;console.log("Waiting "+delaySec+"s before next task...");document.getElementById('lnut-log').textContent="Waiting "+delaySec+"s before next task...";var response=await fetch("assignmentController/completeTask",{"method":"POST","headers":{"Content-Type":"application/json","Authorization":"Bearer "+token},"body":JSON.stringify({taskId:task.id})});console.log("Task "+task.id+" completed");}}catch(e){console.error(e);}}run();})();`;
}
