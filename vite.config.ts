import {readFileSync} from "node:fs";
import vinext from "vinext";
import {defineConfig,type Plugin} from "vite";
import {cloudflare} from "@cloudflare/vite-plugin";
export default defineConfig({
 server:{host:"127.0.0.1"},
 build:{rolldownOptions:{output:{codeSplitting:{groups:[{name:"vinext-navigation",test:/vinext\/dist\/shims\/navigation\.js$/},{name:"react-shared",test:/node_modules\/react\//,priority:20}]}}}},
 plugins:[vinext(),{name:"worker-license-notices",apply:"build",applyToEnvironment:({name})=>name==="rsc",generateBundle(_,bundle){const e=bundle["index.js"];if(e?.type==="chunk")e.code+="\n/*!\n"+readFileSync(new URL("./worker/THIRD_PARTY_NOTICES.txt",import.meta.url),"utf8")+"*/\n";}} satisfies Plugin,cloudflare({viteEnvironment:{name:"rsc",childEnvironments:["ssr"]},inspectorPort:false,config:{name:"finance-os",observability:{enabled:false},main:"./worker/index.ts",compatibility_date:"2026-05-15",compatibility_flags:["nodejs_compat"],d1_databases:[{binding:"DB",database_name:"finance-os",database_id:"00000000-0000-4000-8000-000000000000"}]}})]
});
