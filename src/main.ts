import { createApp } from "vue";
import { store } from "./store";
// normalize.css
import "normalize.css/normalize.css";
// 引入样式
import "./styles/index.ts";
// svg icon
import "virtual:svg-icons-register";

import App from "./App.vue";
import router from "./router";
// 引入指令
import directives from "@/directives";
// 暗黑模式
import { useDarkModeStoreHook } from "@/store/modules/darkMode";

const app = createApp(App);
app.use(store);
app.use(router);
app.use(directives);

// 初始化暗黑模式（确保页面加载时DOM状态正确）
useDarkModeStoreHook().initDarkMode();

app.mount("#app");
