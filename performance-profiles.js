(() => {
	"use strict";

	const profiles = {
		celeron: { width: 640, height: 360 },
		balanced: { width: 960, height: 540 },
		quality: { width: 1920, height: 1080 },
	};
	const preferenceKey = "gta3web-performance-profile";
	const options = document.querySelectorAll('input[name="performanceProfile"]');
	const play = document.getElementById("startGame");
	const launcher = document.getElementById("launchOverlay");
	const loading = document.getElementById("loadingOverlay");

	try {
		const saved = localStorage.getItem(preferenceKey);
		for (const option of options) {
			if (option.value === saved) option.checked = true;
		}
	} catch {
		// Play still works when storage is blocked.
	}

	play.addEventListener("click", () => {
		const selected = Array.from(options).find((option) => option.checked)?.value;
		const id = Object.hasOwn(profiles, selected) ? selected : "celeron";
		const cap = profiles[id];
		const width = Math.max(1, window.innerWidth);
		const height = Math.max(1, window.innerHeight);
		const scale = Math.min(1, cap.width / width, cap.height / height);
		// Keep the viewport's aspect ratio. Match the size the engine uses for
		// rendering and input instead of resizing the drawing buffer post-init.
		const renderSize = {
			width: Math.max(1, Math.round(width * scale)),
			height: Math.max(1, Math.round(height * scale)),
		};
		Module.getGameRenderSize = () => renderSize;
		// Letterbox on later viewport changes so CSS never stretches the game.
		Module.canvas.style.setProperty("--game-aspect", renderSize.width / renderSize.height);
		Module.canvas.style.setProperty("--game-inverse-aspect", renderSize.height / renderSize.width);

		try {
			localStorage.setItem(preferenceKey, id);
		} catch {
			// Saving a preference is optional.
		}

		play.disabled = true;
		launcher.hidden = true;
		loading.hidden = false;
		document.getElementById("loadingStatus").focus({ preventScroll: true });
		const engine = document.createElement("script");
		engine.src = "re3.js";
		engine.addEventListener("error", () => {
			showCrash("The game engine could not load", "Failed to load re3.js. Reload to try again.");
		}, { once: true });
		document.body.append(engine);
	}, { once: true });
})();
