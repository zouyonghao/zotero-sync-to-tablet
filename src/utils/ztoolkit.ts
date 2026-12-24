import {
  BasicTool,
  makeHelperTool,
  ProgressWindowHelper,
  UITool,
  unregister,
} from "zotero-plugin-toolkit";
import { config } from "../../package.json";

export { createZToolkit };

interface MenuOptions {
  tag: "menuitem";
  id: string;
  label: string;
  commandListener: (event?: Event) => void;
  icon?: string;
}

class MenuManager {
  private readonly items: Element[] = [];

  constructor(private readonly ui: UITool) {}

  register(type: "item", options: MenuOptions) {
    if (type !== "item") {
      return;
    }

    for (const win of Zotero.getMainWindows()) {
      const popup = win.document.getElementById("zotero-itemmenu");
      if (!popup) {
        continue;
      }
      if (popup.querySelector(`[id="${options.id}"]`)) {
        continue;
      }

      const menuitem = this.ui.createElement(win.document, "menuitem", {
        attributes: {
          id: options.id,
          label: options.label,
          image: options.icon,
        },
        listeners: [
          {
            type: "command",
            listener: (event: Event) => options.commandListener(event),
          },
        ],
      });

      if (menuitem) {
        popup.appendChild(menuitem);
        this.items.push(menuitem);
      }
    }
  }

  unregisterAll() {
    for (const item of this.items) {
      item.remove();
    }
    this.items.length = 0;
  }
}

class MyToolkit extends BasicTool {
  UI = new UITool(this);
  ProgressWindow = makeHelperTool(ProgressWindowHelper, this);
  Menu = new MenuManager(this.UI);

  unregisterAll() {
    this.Menu.unregisterAll();
    unregister(this);
  }
}

function createZToolkit() {
  const _ztoolkit = new MyToolkit();
  initZToolkit(_ztoolkit);
  return _ztoolkit;
}

function initZToolkit(_ztoolkit: ReturnType<typeof createZToolkit>) {
  const env = __env__;
  _ztoolkit.basicOptions.log.prefix = `[${config.addonName}]`;
  _ztoolkit.basicOptions.log.disableConsole = env === "production";
  _ztoolkit.UI.basicOptions.ui.enableElementJSONLog = __env__ === "development";
  _ztoolkit.UI.basicOptions.ui.enableElementDOMLog = __env__ === "development";
  _ztoolkit.basicOptions.api.pluginID = config.addonID;
  _ztoolkit.ProgressWindow.setIconURI(
    "default",
    `chrome://${config.addonRef}/content/icons/favicon.jpg`,
  );
}
