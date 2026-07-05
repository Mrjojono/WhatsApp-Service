export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set([]),
	mimeTypes: {},
	_: {
		client: {start:"_app/immutable/entry/start.CdmRL1mW.js",app:"_app/immutable/entry/app.D0gjjGH-.js",imports:["_app/immutable/entry/start.CdmRL1mW.js","_app/immutable/chunks/BA2Ex7Wp.js","_app/immutable/chunks/BSrksAlo.js","_app/immutable/entry/app.D0gjjGH-.js","_app/immutable/chunks/BSrksAlo.js","_app/immutable/chunks/ZZwdaZ6j.js","_app/immutable/chunks/BrifoZ2m.js","_app/immutable/chunks/CwQ3F5NW.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js'))
		],
		remotes: {
			
		},
		routes: [
			
		],
		prerendered_routes: new Set(["/","/api-keys","/messages","/sessions","/settings","/tenants"]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
