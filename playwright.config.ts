import {defineConfig,devices} from "@playwright/test";
export default defineConfig({testDir:"./tests/e2e",use:{baseURL:"http://127.0.0.1:3100"},projects:[{name:"firefox",use:{...devices["Desktop Firefox"]}}],webServer:{command:"./node_modules/.bin/next start -p 3100",url:"http://127.0.0.1:3100",reuseExistingServer:true}});
