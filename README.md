#live demo 
https://acasilda.github.io/casilda-todolist/ # TaskFlow — Interactive To-Do List

A responsive, client-side task manager built with HTML, CSS and vanilla JavaScript.

## Features
- Create, read, edit and delete tasks (CRUD)
- Mark tasks as active or completed
- Filter by All, Active and Completed
- Persist tasks with `window.localStorage`
- Dynamic DOM rendering with event delegation
- Responsive dark interface
- No frameworks, dependencies or build tools required

## Run locally
1. Download and extract `todo-list-app.zip`.
2. Open the extracted folder.
3. Open `index.html` in a modern browser.

For the best development experience, open the folder in VS Code and use the Live Server extension.

## Storage
Tasks are saved in this browser under the key `taskflow.tasks.v1`. Data is local to the browser/device and is not synced to other devices.

## Files
- `index.html` — page structure
- `style.css` — responsive styling
- `script.js` — task state, CRUD, filters and local storage
