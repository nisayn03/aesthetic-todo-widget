const {
    app,
    BrowserWindow,
    globalShortcut,
    Tray,
    Menu,
    nativeImage,
    screen
} = require('electron');

const path = require('path');
const fs = require('fs');

let win;
let tray;

let isClickThrough = false;

/* Save file */
const savePath =
    path.join(
        app.getPath('userData'),
        'window-position.json'
    );

/* Load saved position */
function loadPosition() {

    try {

        if (fs.existsSync(savePath)) {

            return JSON.parse(
                fs.readFileSync(savePath)
            );
        }

    } catch (err) {

        console.log(err);
    }

    return null;
}

/* Save position + size */
function savePosition() {

    if (!win) return;

    fs.writeFileSync(
        savePath,
        JSON.stringify(
            win.getBounds()
        )
    );
}

/* Snap window */
function snapToEdges() {

    if (!win) return;

    const bounds =
        win.getBounds();

    const display =
        screen
        .getPrimaryDisplay()
        .workAreaSize;

    const SNAP = 20;

    let x = bounds.x;
    let y = bounds.y;

    if (bounds.x <= SNAP) {
        x = 0;
    }

    if (
        bounds.x + bounds.width >=
        display.width - SNAP
    ) {
        x =
            display.width -
            bounds.width;
    }

    if (bounds.y <= SNAP) {
        y = 0;
    }

    if (
        bounds.y + bounds.height >=
        display.height - SNAP
    ) {
        y =
            display.height -
            bounds.height;
    }

    win.setPosition(x, y);
}

/* Create window */
function createWindow() {

    const saved =
        loadPosition();

    const { width } =
        screen
        .getPrimaryDisplay()
        .workAreaSize;

    win = new BrowserWindow({

        width:
            saved
            ? saved.width
            : 300,

        height:
            saved
            ? saved.height
            : 520,

        minWidth: 300,
        minHeight: 400,

        x:
            saved
            ? saved.x
            : width - 320,

        y:
            saved
            ? saved.y
            : 20,

        icon: path.join(
            __dirname,
            'icon.png'
        ),

        frame: false,

        transparent: true,

        alwaysOnTop: true,

        resizable: true,

        skipTaskbar: false,

        hasShadow: false,

        webPreferences: {
            contextIsolation: true
        }
    });

    win.loadFile('index.html');

    win.setOpacity(0.95);

    win.setAlwaysOnTop(
        true,
        'screen-saver'
    );

    win.setVisibleOnAllWorkspaces(true);

    /* Save on move */
    win.on('move', () => {

        snapToEdges();

        savePosition();
    });

    /* Save on resize */
    win.on('resize', savePosition);

    /* Hide instead of quit */
    win.on('close', (e) => {

        if (!app.isQuiting) {

            e.preventDefault();

            win.hide();
        }
    });

    createTray();

    registerShortcuts();
}

/* Tray */
function createTray() {

    const icon =
        nativeImage.createFromPath(
            path.join(
                __dirname,
                'icon.png'
            )
        );

    tray = new Tray(icon);

    const menu =
        Menu.buildFromTemplate([

            {
                label: 'Show Widget',

                click: () => {
                    win.show();
                }
            },

            {
                label: 'Hide Widget',

                click: () => {
                    win.hide();
                }
            },

            {
                label:
                    'Toggle Click-Through',

                click: () => {

                    isClickThrough =
                        !isClickThrough;

                    win.setIgnoreMouseEvents(
                        isClickThrough,
                        { forward: true }
                    );
                }
            },

            {
                label: 'Quit',

                click: () => {

                    app.isQuiting = true;

                    app.quit();
                }
            }
        ]);

    tray.setToolTip(
        'Aesthetic To-Do'
    );

    tray.setContextMenu(menu);

    /* Tray click */
    tray.on('click', () => {

        win.isVisible()
            ? win.hide()
            : win.show();
    });
}

/* Shortcuts */
function registerShortcuts() {

    /* Click-through */
    globalShortcut.register(
        'Control+Shift+X',
        () => {

            isClickThrough =
                !isClickThrough;

            win.setIgnoreMouseEvents(
                isClickThrough,
                { forward: true }
            );
        }
    );

    /* Increase opacity */
    globalShortcut.register(
        'Control+Up',
        () => {

            const o =
                win.getOpacity();

            win.setOpacity(
                Math.min(
                    o + 0.05,
                    1
                )
            );
        }
    );

    /* Decrease opacity */
    globalShortcut.register(
        'Control+Down',
        () => {

            const o =
                win.getOpacity();

            win.setOpacity(
                Math.max(
                    o - 0.05,
                    0.3
                )
            );
        }
    );

    /* Show / Hide */
    globalShortcut.register(
        'Control+Shift+H',
        () => {

            win.isVisible()
                ? win.hide()
                : win.show();
        }
    );
}

/* Ready */
app.whenReady().then(() => {

    app.setLoginItemSettings({
        openAtLogin: true
    });

    createWindow();
});

/* macOS activate */
app.on('activate', () => {

    if (
        BrowserWindow
        .getAllWindows()
        .length === 0
    ) {
        createWindow();
    }
});

/* Cleanup */
app.on('will-quit', () => {

    globalShortcut.unregisterAll();
});