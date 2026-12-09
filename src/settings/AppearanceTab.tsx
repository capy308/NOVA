import { t, useTranslation } from "../i18n";
import { useEffect, useState } from "react";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import {
	Palette,
	Droplet,
	Contrast,
	Droplets,
	Sun,
	Square,
	Maximize2,
	Sparkles,
	Image as ImageIcon,
	Trash2
} from "lucide-react";
import { SettingRow } from "./SettingRow";

interface AppearanceTabProps {
	themeMode: string;
	handleThemeModeChange: (mode: string) => void;
	themeColor: string;
	handleThemeColorChange: (color: string) => void;
	themeOpacity: number;
	handleOpacityChange: (val: number) => void;
	themeSaturation: number;
	handleSaturationChange: (val: number) => void;
	themeBrightness: number;
	handleBrightnessChange: (val: number) => void;
	cornersEnabled: boolean;
	toggleCorners: () => void;
	edgeShineEnabled: boolean;
	toggleEdgeShine: () => void;
	scale: number;
	handleScaleChange: (val: number) => void;
}

export function AppearanceTab({
	themeMode,
	handleThemeModeChange,
	themeColor,
	handleThemeColorChange,
	themeOpacity,
	handleOpacityChange,
	themeSaturation,
	handleSaturationChange,
	themeBrightness,
	handleBrightnessChange,
	cornersEnabled,
	toggleCorners,
	edgeShineEnabled,
	toggleEdgeShine,
	scale,
	handleScaleChange
}: AppearanceTabProps) {
	useTranslation();
	const [wallpaperPath, setWallpaperPath] = useState("");
	const [wallpaperDraftPath, setWallpaperDraftPath] = useState("");
	const [wallpaperBusy, setWallpaperBusy] = useState(false);
	const [wallpaperError, setWallpaperError] = useState("");
	useEffect(() => {
		invoke<string | null>("get_wallpaper_path")
			.then((path) => setWallpaperPath(path ?? ""))
			.catch((error) => console.error("Could not read the saved Bloom wallpaper:", error));
	}, []);
	const showCustomColor = themeMode === "custom";
	const showAdvancedSliders = themeMode === "custom" || themeMode === "adaptive";
	const chooseWallpaper = async () => {
		setWallpaperError("");
		try {
			const { open } = await import("@tauri-apps/plugin-dialog");
			const selected = await open({
				multiple: false,
				filters: [
					{
						name: t("settings.appearance.wallpaperFiles"),
						extensions: ["jpg", "jpeg", "png", "webp", "mp4", "webm"]
					}
				]
			});
			if (!selected || Array.isArray(selected)) return;

			setWallpaperBusy(true);
			const path = await invoke<string>("stage_wallpaper_file", { sourcePath: selected });
			setWallpaperDraftPath(path);
		} catch (error) {
			console.error("Could not preview the selected Bloom wallpaper:", error);
			setWallpaperError(t("settings.appearance.wallpaperError"));
		} finally {
			setWallpaperBusy(false);
		}
	};
	const applyWallpaper = async () => {
		if (!wallpaperDraftPath) return;
		setWallpaperBusy(true);
		setWallpaperError("");
		try {
			const path = await invoke<string>("apply_wallpaper_file", {
				previewPath: wallpaperDraftPath
			});
			await invoke("save_setting", { key: "bloom-wallpaper-path", value: path });
			setWallpaperPath(path);
			setWallpaperDraftPath("");
			await invoke("show_wallpaper");
		} catch (error) {
			console.error("Could not apply the selected Bloom wallpaper:", error);
			setWallpaperError(t("settings.appearance.wallpaperError"));
		} finally {
			setWallpaperBusy(false);
		}
	};
	const cancelWallpaperPreview = async () => {
		setWallpaperBusy(true);
		setWallpaperError("");
		try {
			await invoke("discard_wallpaper_preview");
			setWallpaperDraftPath("");
		} catch (error) {
			console.error("Could not discard the Bloom wallpaper preview:", error);
			setWallpaperError(t("settings.appearance.wallpaperError"));
		} finally {
			setWallpaperBusy(false);
		}
	};
	const clearWallpaper = async () => {
		setWallpaperBusy(true);
		setWallpaperError("");
		try {
			await invoke("save_setting", { key: "bloom-wallpaper-path", value: "" });
			await invoke("clear_wallpaper");
			setWallpaperPath("");
			setWallpaperDraftPath("");
		} catch (error) {
			console.error("Could not turn off the Bloom wallpaper:", error);
			setWallpaperError(t("settings.appearance.wallpaperError"));
		} finally {
			setWallpaperBusy(false);
		}
	};

	return (
		<>
			<div className="setting-group-label">{t("settings.groups.theme")}</div>
			<div className="setting-group">
				<SettingRow
					previewId="theme-mode"
					icon={Palette}
					label={t("settings.appearance.themeMode")}
					desc={t("settings.appearance.themeModeDesc")}
				>
					<select
						className="settings-select"
						value={themeMode}
						onChange={(e) => handleThemeModeChange(e.target.value)}
					>
						<option value="dark">{t("settings.appearance.themeDark")}</option>
						<option value="light">{t("settings.appearance.themeLight")}</option>
						<option value="custom">{t("settings.appearance.themeCustom")}</option>
						<option value="adaptive">{t("settings.appearance.themeAdaptive")}</option>
					</select>
				</SettingRow>

				{showCustomColor && (
					<SettingRow
						previewId="custom-theme-color"
						icon={Droplet}
						label={t("settings.appearance.customColor")}
						desc={t("settings.appearance.customColorDesc")}
					>
						<div className="color-picker-row">
							<input
								type="color"
								value={themeColor}
								onChange={(e) => handleThemeColorChange(e.target.value)}
								className="color-picker-input"
							/>
							<span className="color-picker-label">{themeColor.toUpperCase()}</span>
						</div>
					</SettingRow>
				)}

				<SettingRow
					previewId="background-opacity"
					icon={Contrast}
					label={t("settings.appearance.opacity")}
					desc={t("settings.appearance.opacityDesc", { percent: Math.round(themeOpacity * 100) })}
					divider={showAdvancedSliders}
				>
					<input
						type="range"
						min="0.1"
						max="1.0"
						step="0.05"
						value={themeOpacity}
						onChange={(e) => handleOpacityChange(parseFloat(e.target.value))}
						className="settings-slider"
					/>
				</SettingRow>

				{showAdvancedSliders && (
					<>
						<SettingRow
							previewId="color-saturation"
							icon={Droplets}
							label={t("settings.appearance.saturation")}
							desc={t("settings.appearance.saturationDesc", {
								percent: Math.round(themeSaturation * 100)
							})}
						>
							<input
								type="range"
								min="0.0"
								max="1.0"
								step="0.02"
								value={themeSaturation}
								onChange={(e) => handleSaturationChange(parseFloat(e.target.value))}
								className="settings-slider"
							/>
						</SettingRow>

						<SettingRow
							previewId="background-brightness"
							icon={Sun}
							label={t("settings.appearance.brightness")}
							desc={t("settings.appearance.brightnessDesc", {
								percent: Math.round(themeBrightness * 100)
							})}
							divider={false}
						>
							<input
								type="range"
								min="0.0"
								max="1.0"
								step="0.02"
								value={themeBrightness}
								onChange={(e) => handleBrightnessChange(parseFloat(e.target.value))}
								className="settings-slider"
							/>
						</SettingRow>
					</>
				)}
			</div>

			<div className="setting-group-label">{t("settings.groups.display")}</div>
			<div className="setting-group">
				<SettingRow
					icon={ImageIcon}
					label={t("settings.appearance.wallpaper")}
					desc={wallpaperDraftPath
						? t("settings.appearance.wallpaperPreviewing", {
								name:
									wallpaperDraftPath.split(/[\\/]/).pop() ||
									t("settings.appearance.wallpaperSelected")
							})
						: wallpaperPath
							? wallpaperPath.split(/[\\/]/).pop() || t("settings.appearance.wallpaperSelected")
							: t("settings.appearance.wallpaperDesc")}
					divider
				>
					<div className="wallpaper-settings-actions">
						<button
							type="button"
							className="onboarding-settings-launch"
							disabled={wallpaperBusy}
							onClick={() => void chooseWallpaper()}
						>
							{t("settings.appearance.wallpaperChoose")}
						</button>
						{wallpaperPath && !wallpaperDraftPath && (
							<button
								type="button"
								className="wallpaper-clear-button"
								aria-label={t("settings.appearance.wallpaperClear")}
								title={t("settings.appearance.wallpaperClear")}
								disabled={wallpaperBusy}
								onClick={() => void clearWallpaper()}
							>
								<Trash2 size={14} />
							</button>
						)}
					</div>
				</SettingRow>
				{wallpaperDraftPath && (
					<div className="wallpaper-preview-row">
						{["mp4", "webm"].includes(
							wallpaperDraftPath.split(".").pop()?.toLowerCase() ?? ""
						) ? (
							<video
								className="wallpaper-preview-media"
								src={convertFileSrc(wallpaperDraftPath)}
								autoPlay
								muted
								loop
								playsInline
							/>
						) : (
							<img
								className="wallpaper-preview-media"
								src={convertFileSrc(wallpaperDraftPath)}
								alt=""
							/>
						)}
						<button
							type="button"
							className="onboarding-settings-launch"
							disabled={wallpaperBusy}
							onClick={() => void applyWallpaper()}
						>
							{t("settings.appearance.wallpaperApply")}
						</button>
						<button
							type="button"
							className="wallpaper-clear-button"
							aria-label={t("settings.appearance.wallpaperCancel")}
							title={t("settings.appearance.wallpaperCancel")}
							disabled={wallpaperBusy}
							onClick={() => void cancelWallpaperPreview()}
						>
							<Trash2 size={14} />
						</button>
					</div>
				)}
				{wallpaperError && (
					<p className="onboarding-settings-error" role="alert">
						{wallpaperError}
					</p>
				)}
				<SettingRow
					previewId="edge-shine"
					icon={Sparkles}
					label={t("ui.appearanceTab.edgeShine")}
					desc={t("ui.appearanceTab.softReflectionsAroundTheDockAndNotchTurnOffIf")}
				>
					<label className="toggle-switch">
						<input
							type="checkbox"
							aria-label={t("ui.appearanceTab.edgeShine")}
							checked={edgeShineEnabled}
							onChange={toggleEdgeShine}
						/>
						<span className="slider"></span>
					</label>
				</SettingRow>
				<SettingRow
					previewId="screen-corners"
					icon={Square}
					label={t("settings.appearance.corners")}
					desc={t("settings.appearance.cornersDesc")}
				>
					<label className="toggle-switch">
						<input type="checkbox" checked={cornersEnabled} onChange={toggleCorners} />
						<span className="slider"></span>
					</label>
				</SettingRow>

				<SettingRow
					previewId="ui-font-scale"
					icon={Maximize2}
					label={t("settings.appearance.scale")}
					desc={t("settings.appearance.scaleDesc", { percent: Math.round(scale * 100) })}
					divider={false}
				>
					<div className="scale-button-container">
						<button
							onClick={() => handleScaleChange(Math.max(0.8, parseFloat((scale - 0.1).toFixed(1))))}
							disabled={scale <= 0.8}
							className="scale-adjust-btn"
							title={t("settings.appearance.decreaseScale")}
						>
							—
						</button>
						<span className="scale-display-value">{Math.round(scale * 100)}%</span>
						<button
							onClick={() => handleScaleChange(Math.min(1.3, parseFloat((scale + 0.1).toFixed(1))))}
							disabled={scale >= 1.3}
							className="scale-adjust-btn"
							title={t("settings.appearance.increaseScale")}
						>
							+
						</button>
					</div>
				</SettingRow>
			</div>
		</>
	);
}
