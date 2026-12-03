import { defineConfig } from "@tarojs/cli";

export default defineConfig({
  env: {
    NODE_ENV: '"production"',
  },
  defineConstants: {
    BASE_URL: JSON.stringify("https://dsh.example.com"),
  },
  mini: {},
});