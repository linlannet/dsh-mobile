import { defineConfig } from "@tarojs/cli";

export default defineConfig({
  env: {
    NODE_ENV: '"development"',
  },
  defineConstants: {
    BASE_URL: JSON.stringify("http://127.0.0.1:8090"),
  },
  mini: {},
});