import { Menu, Submenu, MenuItem, CheckMenuItem, PredefinedMenuItem } from "@tauri-apps/api/menu";

export interface AppMenuCallbacks {
  onAddEntry: () => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onToggleSound: (checked: boolean) => void;
  initialSoundEnabled: boolean;
}

export async function buildAppMenu(callbacks: AppMenuCallbacks): Promise<{ soundItem: CheckMenuItem }> {
  const appSubmenu = await Submenu.new({
    text: "Stechuhr 3000",
    items: [
      await PredefinedMenuItem.new({ item: { About: { name: "Stechuhr 3000", version: "0.1.1" } } }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await MenuItem.new({
        id: "settings",
        text: "Settings…",
        accelerator: "CmdOrCtrl+,",
        action: callbacks.onOpenSettings,
      }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await PredefinedMenuItem.new({ item: "Services" }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await PredefinedMenuItem.new({ item: "Hide" }),
      await PredefinedMenuItem.new({ item: "HideOthers" }),
      await PredefinedMenuItem.new({ item: "ShowAll" }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await PredefinedMenuItem.new({ item: "Quit" }),
    ],
  });

  const fileSubmenu = await Submenu.new({
    text: "File",
    items: [
      await MenuItem.new({
        id: "add-entry",
        text: "Add Entry…",
        accelerator: "CmdOrCtrl+N",
        action: callbacks.onAddEntry,
      }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await MenuItem.new({
        id: "export",
        text: "Export…",
        accelerator: "CmdOrCtrl+E",
        action: callbacks.onOpenExport,
      }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await PredefinedMenuItem.new({ item: "CloseWindow" }),
    ],
  });

  const editSubmenu = await Submenu.new({
    text: "Edit",
    items: [
      await PredefinedMenuItem.new({ item: "Undo" }),
      await PredefinedMenuItem.new({ item: "Redo" }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await PredefinedMenuItem.new({ item: "Cut" }),
      await PredefinedMenuItem.new({ item: "Copy" }),
      await PredefinedMenuItem.new({ item: "Paste" }),
      await PredefinedMenuItem.new({ item: "SelectAll" }),
    ],
  });

  const soundItem = await CheckMenuItem.new({
    id: "toggle-sound",
    text: "Enable Sound Effects",
    checked: callbacks.initialSoundEnabled,
    action: async () => {
      const checked = await soundItem.isChecked();
      callbacks.onToggleSound(checked);
    },
  });

  const viewSubmenu = await Submenu.new({
    text: "View",
    items: [soundItem],
  });

  const windowSubmenu = await Submenu.new({
    text: "Window",
    items: [
      await PredefinedMenuItem.new({ item: "Minimize" }),
      await PredefinedMenuItem.new({ item: "Fullscreen" }),
    ],
  });
  await windowSubmenu.setAsWindowsMenuForNSApp();

  const menu = await Menu.new({
    items: [appSubmenu, fileSubmenu, editSubmenu, viewSubmenu, windowSubmenu],
  });

  await menu.setAsAppMenu();

  return { soundItem };
}
