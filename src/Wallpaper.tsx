import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import "./Wallpaper.css";

function Wallpaper() {
	const [path, setPath] = useState("");

	useEffect(() => {
		let active = true;
		let unlisten: (() => void) | undefined;

		const refresh = async () => {
			try {
				const current = await invoke<string | null>("get_wallpaper_path");
				if (active) setPath(current ?? "");
			} catch (error) {
				console.error("Could not load the Bloom wallpaper:", error);
			}
		};

		void refresh();
		void listen("wallpaper-changed", refresh)
			.then((stop) => {
				if (active) unlisten = stop;
				else stop();
			})
			.catch((error) => console.error("Could not listen for wallpaper changes:", error));

		return () => {
			active = false;
			unlisten?.();
		};
	}, []);

	if (!path) return null;

	const src = convertFileSrc(path);
	const extension = path.split(".").pop()?.toLowerCase();
	const isVideo = extension === "mp4" || extension === "webm";

	return isVideo ? (
		<video className="desktop-wallpaper" src={src} autoPlay muted loop playsInline />
	) : (
		<img className="desktop-wallpaper" src={src} alt="" draggable={false} />
	);
}

createRoot(document.getElementById("root")!).render(<Wallpaper />);
