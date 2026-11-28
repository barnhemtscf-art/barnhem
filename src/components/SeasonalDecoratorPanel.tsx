import React, { useEffect, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import {
  ChristmasTopperStyle,
  ChristmasTreePalette,
  FestivalId,
  Language,
  SeasonalDecorConfig,
  TreeOrnamentId,
} from '../types/barnhem';
import {
  CHRISTMAS_TOPPERS,
  CHRISTMAS_TREE_PALETTES,
  FESTIVAL_PRESETS,
  getFestivalPreset,
  resolveSeasonalDecor,
  SEASONAL_BANNER_PRESETS,
  TREE_ORNAMENT_OPTIONS,
} from '../utils/seasonalDecor';
import { FestivalShowcaseSvg } from './SeasonalTreeShowcase';

interface SeasonalDecoratorPanelProps {
  lang: Language;
  config: SeasonalDecorConfig;
  editorLabel?: string;
  onSave: (nextConfig: SeasonalDecorConfig) => void;
  onClose?: () => void;
}

export const SeasonalDecoratorPanel: React.FC<SeasonalDecoratorPanelProps> = ({
  lang,
  config,
  editorLabel,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<SeasonalDecorConfig>(() => resolveSeasonalDecor(config));
  const configSignature = JSON.stringify(resolveSeasonalDecor(config));

  useEffect(() => {
    setDraft(resolveSeasonalDecor(config));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configSignature]);

  const handleSelectFestival = (festival: FestivalId) => {
    const preset = getFestivalPreset(festival);
    setDraft((prev) => ({
      ...prev,
      festival,
      bannerText: lang === 'th' ? preset.defaultBannerTh : preset.defaultBannerEn,
    }));
  };

  const handleToggleOrnament = (ornamentId: TreeOrnamentId) => {
    setDraft((prev) => {
      const exists = prev.ornaments.includes(ornamentId);
      const nextOrnaments = exists
        ? prev.ornaments.filter((o) => o !== ornamentId)
        : [...prev.ornaments, ornamentId];
      return {
        ...prev,
        ornaments: nextOrnaments,
      };
    });
  };

  const handleSave = () => {
    const next = resolveSeasonalDecor({
      ...draft,
      updatedByLabel: editorLabel || draft.updatedByLabel || 'ทีมงาน',
    });
    onSave(next);
    onClose?.();
  };

  const activePreset = getFestivalPreset(draft.festival);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Live Tree / Festival Preview on Pink Backdrop */}
        <div className="flex flex-col items-center justify-between rounded-[24px] border-2 border-[#F7BBD0] bg-[#FFF2F6] p-4 text-center lg:col-span-5">
          <div className="w-full space-y-1">
            <div className="text-xs font-semibold text-[#7C4D61]">
              {lang === 'th'
                ? 'ตัวอย่างบนพื้นหลังสีชมพู (กดที่ของตกแต่งบนต้นเพื่อสลับได้)'
                : 'Live Preview on Pink Backdrop'}
            </div>
            <div
              className="mx-auto inline-block rounded-full border px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: activePreset.accentBg,
                borderColor: activePreset.accentBorder,
                color: activePreset.accentText,
              }}
            >
              {activePreset.emoji} {draft.bannerText || activePreset.defaultBannerTh}
            </div>
          </div>

          <div className="my-3 flex min-h-[220px] items-center justify-center">
            {draft.festival === 'none' ? (
              <div className="rounded-2xl border border-dashed border-[#EC82A5] bg-white/80 px-6 py-8 text-center">
                <div className="text-3xl">🌸</div>
                <p className="mt-1.5 text-sm font-semibold text-[#4A1F31]">
                  {lang === 'th' ? 'โหมดสีชมพูซากุระปกติ' : 'Classic Sakura Pink Mode'}
                </p>
                <p className="text-xs text-[#7C4D61]">
                  {lang === 'th'
                    ? 'เลือกเทศกาลด้านขวาเพื่อเปิดตกแต่งได้เลยค่ะ'
                    : 'Choose any festival on the right to decorate'}
                </p>
              </div>
            ) : (
              <FestivalShowcaseSvg
                config={draft}
                className="h-56 w-52 drop-shadow-sm"
                onToggleOrnament={
                  draft.festival === 'christmas' ? handleToggleOrnament : undefined
                }
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#7C4D61]">
            <span>🌸 {lang === 'th' ? 'คงพื้นหลังสีชมพูไว้เสมอ' : 'Pink background preserved'}</span>
            {draft.updatedByLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>อัปเดตโดย {draft.updatedByLabel}</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Team Customization Controls */}
        <div className="space-y-4 lg:col-span-7">
          {/* 1. Festival Selector */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-[#4A1F31]">
              1. {lang === 'th' ? 'เลือกเทศกาลประจำบ้าน' : 'Select Seasonal Festival'}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FESTIVAL_PRESETS.map((fest) => {
                const active = draft.festival === fest.id;
                return (
                  <button
                    key={fest.id}
                    type="button"
                    data-testid={`festival-option-${fest.id}`}
                    aria-pressed={active}
                    onClick={() => handleSelectFestival(fest.id)}
                    className={`pastel-btn flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                      active
                        ? 'border-[#7D193D] bg-[#FFDCE7] text-[#7D193D] shadow-xs'
                        : 'border-[#F7BBD0] bg-white text-[#4A1F31] hover:bg-[#FFF2F6]'
                    }`}
                  >
                    <span>{fest.emoji}</span>
                    <span>{lang === 'th' ? fest.labelTh : fest.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Christmas Tree Specific Options */}
          {draft.festival === 'christmas' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-xs font-bold text-[#4A1F31]">
                    2. {lang === 'th' ? 'โทนสีต้นคริสต์มาส' : 'Christmas Tree Style'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CHRISTMAS_TREE_PALETTES.map((pal) => {
                      const active = draft.treeStyle === pal.id;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          data-testid={`tree-style-${pal.id}`}
                          aria-pressed={active}
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              treeStyle: pal.id as ChristmasTreePalette,
                            }))
                          }
                          className={`pastel-btn min-h-[38px] rounded-xl border-2 px-3 text-xs font-bold whitespace-nowrap ${
                            active
                              ? 'border-[#145334] bg-[#E6F5EC] text-[#145334]'
                              : 'border-[#F7BBD0] bg-white text-[#4A1F31] hover:bg-[#FFF2F6]'
                          }`}
                        >
                          {pal.emoji} {lang === 'th' ? pal.labelTh : pal.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-bold text-[#4A1F31]">
                    3. {lang === 'th' ? 'ยอดต้นคริสต์มาส' : 'Tree Topper'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CHRISTMAS_TOPPERS.map((top) => {
                      const active = draft.topper === top.id;
                      return (
                        <button
                          key={top.id}
                          type="button"
                          data-testid={`tree-topper-${top.id}`}
                          aria-pressed={active}
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              topper: top.id as ChristmasTopperStyle,
                            }))
                          }
                          className={`pastel-btn min-h-[38px] rounded-xl border-2 px-2.5 text-xs font-bold whitespace-nowrap ${
                            active
                              ? 'border-[#7D193D] bg-[#FFDCE7] text-[#7D193D]'
                              : 'border-[#F7BBD0] bg-white text-[#4A1F31] hover:bg-[#FFF2F6]'
                          }`}
                        >
                          {top.emoji} {lang === 'th' ? top.labelTh : top.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Tree Ornaments */}
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#4A1F31]">
                    4. {lang === 'th' ? 'ของตกแต่งบนต้น & ของขวัญใต้ต้น' : 'Tree Ornaments & Gifts'} (
                    {draft.ornaments.length}/{TREE_ORNAMENT_OPTIONS.length})
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          ornaments: TREE_ORNAMENT_OPTIONS.map((o) => o.id),
                        }))
                      }
                      className="text-[11px] font-bold text-[#7D193D] underline hover:opacity-80"
                    >
                      {lang === 'th' ? 'ใส่ทั้งหมด' : 'Select all'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, ornaments: [] }))}
                      className="text-[11px] font-bold text-[#7C4D61] underline hover:opacity-80"
                    >
                      {lang === 'th' ? 'ถอดออกหมด' : 'Clear all'}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {TREE_ORNAMENT_OPTIONS.map((orn) => {
                    const active = draft.ornaments.includes(orn.id);
                    return (
                      <button
                        key={orn.id}
                        type="button"
                        data-testid={`ornament-toggle-${orn.id}`}
                        aria-pressed={active}
                        onClick={() => handleToggleOrnament(orn.id)}
                        className={`pastel-btn flex min-h-[38px] items-center justify-center gap-1 rounded-xl border-2 px-2 text-xs font-semibold whitespace-nowrap ${
                          active
                            ? 'border-[#EC82A5] bg-[#FFE8F0] text-[#7D193D]'
                            : 'border-[#F3DDE5] bg-white text-[#7C4D61] hover:bg-[#FFF8FA]'
                        }`}
                      >
                        <span>{orn.emoji}</span>
                        <span>{lang === 'th' ? orn.labelTh : orn.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Lights & Snowfall Toggles */}
          {draft.festival !== 'none' && (
            <div className="flex flex-wrap gap-2">
              {draft.festival === 'christmas' && (
                <button
                  type="button"
                  data-testid="toggle-tree-lights"
                  aria-pressed={draft.lightsOn}
                  onClick={() => setDraft((prev) => ({ ...prev, lightsOn: !prev.lightsOn }))}
                  className={`pastel-btn min-h-[40px] rounded-xl border-2 px-3.5 text-xs font-bold whitespace-nowrap ${
                    draft.lightsOn
                      ? 'border-[#E2BA4A] bg-[#FFF5BA] text-[#61450B]'
                      : 'border-[#F7BBD0] bg-white text-[#7C4D61]'
                  }`}
                >
                  💡 {draft.lightsOn ? 'เปิดไฟกระพริบบนต้นอยู่ ✓' : 'เปิดไฟกระพริบ'}
                </button>
              )}
              <button
                type="button"
                data-testid="toggle-pink-snowfall"
                aria-pressed={draft.snowfall}
                onClick={() => setDraft((prev) => ({ ...prev, snowfall: !prev.snowfall }))}
                className={`pastel-btn min-h-[40px] rounded-xl border-2 px-3.5 text-xs font-bold whitespace-nowrap ${
                  draft.snowfall
                    ? 'border-[#EC82A5] bg-[#FFDCE7] text-[#7D193D]'
                    : 'border-[#F7BBD0] bg-white text-[#7C4D61]'
                }`}
              >
                ❄️ {draft.snowfall ? 'โปรยหิมะ/ละอองเทศกาลบนพื้นชมพู ✓' : 'เปิดละอองหิมะเทศกาล'}
              </button>
            </div>
          )}

          {/* Banner Message */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#4A1F31]">
              {lang === 'th' ? 'ข้อความป้ายอวยพรหน้าแรก' : 'Front Door Greeting Banner'}
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.bannerText}
              onChange={(e) => setDraft((prev) => ({ ...prev, bannerText: e.target.value }))}
              placeholder="Merry Christmas · บ้านแสนสุข"
              aria-label={lang === 'th' ? 'ข้อความป้ายอวยพรหน้าแรก' : 'Front Door Greeting Banner'}
              className="min-h-[44px] w-full rounded-xl border-2 border-[#F7BBD0] bg-white px-3.5 text-sm font-medium text-[#4A1F31] focus:border-[#EC82A5] focus:outline-none"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(SEASONAL_BANNER_PRESETS[draft.festival] || []).map((presetText) => (
                <button
                  key={presetText}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, bannerText: presetText }))}
                  className="min-h-[30px] rounded-lg border border-[#F7BBD0] bg-[#FFF2F6] px-2.5 text-[11px] font-semibold text-[#7D193D] hover:bg-[#FFE4EE]"
                >
                  {presetText}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F7BBD0] pt-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[16px] border-2 border-[#F7BBD0] bg-white px-4 text-sm font-bold text-[#7C4D61] hover:bg-[#FFF2F6]"
          >
            {lang === 'th' ? 'ยกเลิก' : 'Cancel'}
          </button>
        )}
        <button
          type="button"
          data-testid="save-seasonal-decor-btn"
          onClick={handleSave}
          className="pastel-btn inline-flex min-h-[44px] items-center gap-2 rounded-[16px] border-2 border-[#E56D96] bg-[#FBC6D8] px-5 text-sm font-bold text-[#7D193D] shadow-xs hover:brightness-[0.97]"
        >
          <Check className="h-4 w-4" />
          <span>
            {lang === 'th'
              ? 'บันทึกการตกแต่งเทศกาล ✓'
              : 'Save Seasonal Decoration ✓'}
          </span>
        </button>
      </div>
    </div>
  );
};

interface SeasonalDecoratorModalProps {
  isOpen: boolean;
  lang: Language;
  config: SeasonalDecorConfig;
  onSave: (nextConfig: SeasonalDecorConfig) => void;
  onClose: () => void;
}

export const SeasonalDecoratorModal: React.FC<SeasonalDecoratorModalProps> = ({
  isOpen,
  lang,
  config,
  onSave,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'th' ? 'สตูดิโอตกแต่งต้นคริสต์มาสและเทศกาล' : 'Team Seasonal Decorator'}
      data-testid="seasonal-decorator-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="pastel-card max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border-2 border-[#EC82A5] bg-[#FFF9FB] p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#F7BBD0] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFDCE7] text-xl">
              🎄
            </span>
            <div>
              <h2 className="flex items-center gap-1.5 text-base font-bold text-[#4A1F31] sm:text-lg">
                <Sparkles className="h-4 w-4 text-[#E56D96]" />
                <span>
                  {lang === 'th'
                    ? 'สตูดิโอตกแต่งต้นคริสต์มาส & เทศกาลของทีม'
                    : 'Team Seasonal & Christmas Tree Decorator'}
                </span>
              </h2>
              <p className="text-xs text-[#7C4D61]">
                {lang === 'th'
                  ? 'ช่วยกันตกแต่งต้นคริสต์มาสและเปลี่ยนเทศกาลได้ตลอด โดยยังคงพื้นหลังสีชมพูไว้เหมือนเดิม'
                  : 'Customize the Christmas tree and seasonal theme while keeping the signature pink backdrop'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'th' ? 'ปิดหน้าต่างตกแต่งเทศกาล' : 'Close seasonal decorator'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F7BBD0] bg-white text-[#7D193D] hover:bg-[#FFDCE7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <SeasonalDecoratorPanel
          lang={lang}
          config={config}
          editorLabel="ทีมงาน"
          onSave={onSave}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
