import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FolderOpen,
  HeartPulse,
  History,
  KeyRound,
  Package,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { compressReceiptImageToDataUrl } from '../services/firestoreSync';
import {
  AlertModalPayload,
  DoorCommandConfig,
  Language,
  Member,
  QuickCodeId,
  SickReport,
  SupplyRequest,
  SupplyRequestStatus,
} from '../types/barnhem';
import {
  BARNHEM_HOLIDAY_14_ZONES,
  BARNHEM_KITCHEN_WEEKLY_DUTY,
  BARNHEM_TRASH_DUTY,
  buildKidActivityLogs,
  KidActivityKind,
  QUICK_CODE_DIRECTORY_ITEMS,
  QuickDirectoryCategory,
} from '../utils/quickCodes';
import { formatDateStr, formatTimeHMS, getLaundryQueue } from '../utils/rules';
import { PastelFrameId, getPastelFrameTheme } from '../utils/pastelFrames';

interface QuickCodePortalViewProps {
  lang: Language;
  now: Date;
  activeCode: QuickCodeId;
  frameId: PastelFrameId;
  kids: Member[];
  staffMembers: Member[];
  creatorPins: string[];
  doorCommands: DoorCommandConfig[];
  sickReports: SickReport[];
  supplyRequests: SupplyRequest[];
  onSelectCode: (code: QuickCodeId) => void;
  onExit: () => void;
  onCreateSickReport: (params: {
    kid: Member;
    symptom: string;
    details: string;
  }) => void;
  onResolveSickWithPin: (params: {
    reportId: string;
    kidId: string;
    staffPin: string;
  }) => { ok: boolean };
  onCreateSupplyRequest: (
    req: Omit<SupplyRequest, 'id' | 'status' | 'dateStr' | 'createdAt'>
  ) => void;
  onUpdateSupplyRequestStatusWithPin: (params: {
    requestId: string;
    nextStatus: SupplyRequestStatus;
    staffPin: string;
  }) => { ok: boolean };
  onShowAlert: (payload: Omit<AlertModalPayload, 'id'>) => void;
}

const SYMPTOM_PRESETS = [
  'ตัวร้อน / มีไข้',
  'ปวดหัว / วิงเวียน',
  'ปวดท้อง',
  'ไอ / เจ็บคอ / มีน้ำมูก',
  'ท้องเสีย / คลื่นไส้',
  'แผล / ฟกช้ำ / ปวดเมื่อย',
];

const SUPPLY_CATEGORIES = [
  'ของใช้ส่วนรวม',
  'เครื่องครัว / น้ำยาทำความสะอาด',
  'อุปกรณ์การเรียน',
  'ยา / ปฐมพยาบาล',
  'อื่นๆ',
];

export const QuickCodePortalView: React.FC<QuickCodePortalViewProps> = ({
  lang,
  now,
  activeCode,
  frameId,
  kids,
  doorCommands,
  sickReports,
  supplyRequests,
  onSelectCode,
  onExit,
  onCreateSickReport,
  onResolveSickWithPin,
  onCreateSupplyRequest,
  onUpdateSupplyRequestStatusWithPin,
  onShowAlert,
}) => {
  const theme = getPastelFrameTheme(frameId);
  const todayStr = formatDateStr(now);
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
  const laundry = getLaundryQueue(now);

  // 000 Directory state
  const [dirCategory, setDirCategory] = useState<QuickDirectoryCategory>('all');
  const [dirSearch, setDirSearch] = useState('');

  // 001 Activity history state
  const [logSearch, setLogSearch] = useState('');
  const [logKidFilter, setLogKidFilter] = useState<string>('all');
  const [logGroupFilter, setLogGroupFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [logKindFilter, setLogKindFilter] = useState<'all' | KidActivityKind>('all');

  // 002 Duty roster state
  const [dutyTab, setDutyTab] = useState<'all' | 'today' | 'zones14' | 'kitchen' | 'trash'>('all');
  const [dutySearch, setDutySearch] = useState('');

  // 003 Supply Request & Receipt Folder state
  const [supplyMode, setSupplyMode] = useState<'request' | 'receipt'>('request');
  const [supplyFilter, setSupplyFilter] = useState<'all' | 'request' | 'receipt'>('all');
  const [requesterName, setRequesterName] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState(SUPPLY_CATEGORIES[0]);
  const [itemQuantity, setItemQuantity] = useState('1');
  const [itemAmountStr, setItemAmountStr] = useState('');
  const [itemNote, setItemNote] = useState('');
  const [receiptBase64, setReceiptBase64] = useState('');
  const [receiptKb, setReceiptKb] = useState<number | null>(null);
  const [isCompressingReceipt, setIsCompressingReceipt] = useState(false);
  const [previewReceiptImg, setPreviewReceiptImg] = useState<{ title: string; src: string } | null>(
    null
  );
  const [pendingSupplyApprove, setPendingSupplyApprove] = useState<{
    req: SupplyRequest;
    nextStatus: SupplyRequestStatus;
  } | null>(null);
  const [supplyPinInput, setSupplyPinInput] = useState('');
  const [showSupplyPin, setShowSupplyPin] = useState(false);

  // 004 Sick Report state
  const [sickKidId, setSickKidId] = useState('');
  const [sickSymptom, setSickSymptom] = useState('');
  const [sickDetails, setSickDetails] = useState('');
  const [pendingSickResolve, setPendingSickResolve] = useState<SickReport | null>(null);
  const [sickResolvePin, setSickResolvePin] = useState('');
  const [showSickResolvePin, setShowSickResolvePin] = useState(false);

  // Filtered 000 items
  const filteredDirectoryItems = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return QUICK_CODE_DIRECTORY_ITEMS.filter((item) => {
      if (dirCategory !== 'all' && item.category !== dirCategory) return false;
      if (!q) return true;
      return (
        item.code.includes(q) ||
        item.titleTh.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.subtitleTh.toLowerCase().includes(q)
      );
    });
  }, [dirCategory, dirSearch]);

  // 001 logs
  const allLogs = useMemo(
    () => buildKidActivityLogs(kids, doorCommands, todayStr),
    [kids, doorCommands, todayStr]
  );

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return allLogs.filter((row) => {
      if (logKidFilter !== 'all' && row.kidId !== logKidFilter) return false;
      if (logGroupFilter !== 'all' && row.ageGroup !== logGroupFilter) return false;
      if (logKindFilter !== 'all' && row.kind !== logKindFilter) return false;
      if (!q) return true;
      return (
        row.kidNickname.toLowerCase().includes(q) ||
        row.label.toLowerCase().includes(q) ||
        (row.detailNote || '').toLowerCase().includes(q) ||
        row.dateStr.includes(q)
      );
    });
  }, [allLogs, logGroupFilter, logKidFilter, logKindFilter, logSearch]);

  const logStats = useMemo(() => {
    let earned = 0;
    let spent = 0;
    let todayDoorCount = 0;
    for (const row of filteredLogs) {
      if (row.kind === 'door_today') {
        todayDoorCount += 1;
      } else if (row.amount > 0) {
        earned += row.amount;
      } else if (row.amount < 0) {
        spent += Math.abs(row.amount);
      }
    }
    return {
      total: filteredLogs.length,
      earned,
      spent,
      todayDoorCount,
    };
  }, [filteredLogs]);

  // 002 duty filters
  const dutyQuery = dutySearch.trim().toLowerCase();
  const todayKitchen = BARNHEM_KITCHEN_WEEKLY_DUTY.find((d) => d.dayIndex === dayOfWeek);
  const todayTrash = BARNHEM_TRASH_DUTY.find((t) => t.dayIndex === dayOfWeek) || null;

  const filteredZones14 = useMemo(() => {
    if (!dutyQuery) return BARNHEM_HOLIDAY_14_ZONES;
    return BARNHEM_HOLIDAY_14_ZONES.filter(
      (z) =>
        z.zoneNameTh.toLowerCase().includes(dutyQuery) ||
        z.tasksTh.toLowerCase().includes(dutyQuery) ||
        z.kidNames.some((n) => n.toLowerCase().includes(dutyQuery))
    );
  }, [dutyQuery]);

  const filteredKitchen = useMemo(() => {
    if (!dutyQuery) return BARNHEM_KITCHEN_WEEKLY_DUTY;
    return BARNHEM_KITCHEN_WEEKLY_DUTY.filter(
      (k) =>
        k.dayLabelTh.toLowerCase().includes(dutyQuery) ||
        k.noteTh.toLowerCase().includes(dutyQuery) ||
        k.kidNames.some((n) => n.toLowerCase().includes(dutyQuery))
    );
  }, [dutyQuery]);

  const filteredTrash = useMemo(() => {
    if (!dutyQuery) return BARNHEM_TRASH_DUTY;
    return BARNHEM_TRASH_DUTY.filter(
      (tr) =>
        tr.dayLabelTh.toLowerCase().includes(dutyQuery) ||
        tr.tasksTh.toLowerCase().includes(dutyQuery) ||
        tr.kidNames.some((n) => n.toLowerCase().includes(dutyQuery))
    );
  }, [dutyQuery]);

  // 003 Supply & Receipt handlers
  const handleReceiptFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingReceipt(true);
    try {
      const compressed = await compressReceiptImageToDataUrl(file);
      const approxKb = Math.max(1, Math.round((compressed.length * 0.75) / 1024));
      setReceiptBase64(compressed);
      setReceiptKb(approxKb);
    } catch {
      onShowAlert({
        icon: '⚠️',
        title: 'ไม่สามารถย่อขนาดรูปใบเสร็จได้',
        message: 'กรุณาเลือกรูปภาพไฟล์ JPG/PNG อีกครั้งค่ะ',
        tone: 'yellow',
      });
    } finally {
      setIsCompressingReceipt(false);
    }
  };

  const handleSubmitSupplyForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRequester = requesterName.trim();
    const cleanItem = itemName.trim();
    if (!cleanRequester || !cleanItem) {
      onShowAlert({
        icon: '⚠️',
        title: 'กรุณากรอกข้อมูลให้ครบ',
        message:
          supplyMode === 'receipt'
            ? 'กรุณากรอกชื่อผู้ส่งใบเสร็จ และชื่อรายการ/ร้านค้า'
            : 'กรุณากรอกชื่อผู้ขอเบิก และชื่อของใช้ที่ต้องการเบิก',
        tone: 'yellow',
      });
      return;
    }
    if (supplyMode === 'receipt' && !receiptBase64) {
      onShowAlert({
        icon: '📷',
        title: 'กรุณาแนบรูปใบเสร็จ',
        message: 'เลือกรูปใบเสร็จเพื่อให้ระบบย่อขนาดไฟล์อัตโนมัติก่อนส่งเข้าแฟ้มเหลืองค่ะ',
        tone: 'yellow',
      });
      return;
    }

    const parsedAmount = itemAmountStr.trim() ? Number(itemAmountStr.trim()) : undefined;
    if (
      parsedAmount !== undefined &&
      (Number.isNaN(parsedAmount) || parsedAmount < 0 || parsedAmount > 1000000)
    ) {
      onShowAlert({
        icon: '⚠️',
        title: 'จำนวนเงินไม่ถูกต้อง',
        message: 'กรุณากรอกยอดเงินเป็นตัวเลขที่ถูกต้องค่ะ',
        tone: 'yellow',
      });
      return;
    }

    onCreateSupplyRequest({
      requesterName: cleanRequester,
      itemName: cleanItem,
      category: itemCategory,
      quantity: supplyMode === 'receipt' ? 'ใบเสร็จ' : itemQuantity.trim() || '1',
      ...(parsedAmount !== undefined ? { amountThb: parsedAmount } : {}),
      note: itemNote.trim(),
      ...(receiptBase64 ? { receiptImageBase64: receiptBase64 } : {}),
      entryType: supplyMode,
    });

    setItemName('');
    setItemQuantity('1');
    setItemAmountStr('');
    setItemNote('');
    setReceiptBase64('');
    setReceiptKb(null);
  };

  const filteredSupplyRequests = useMemo(() => {
    if (supplyFilter === 'all') return supplyRequests;
    return supplyRequests.filter((r) => r.entryType === supplyFilter);
  }, [supplyFilter, supplyRequests]);

  // 004 Sick report handlers
  const selectedSickKid = kids.find((k) => k.id === sickKidId) || null;
  const activeSickReports = sickReports.filter((r) => !r.resolved);

  const handleSubmitSickReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSickKid) {
      onShowAlert({
        icon: '🤒',
        title: 'กรุณาเลือกชื่อน้อง',
        message: 'แตะเลือกชื่อน้องที่ต้องการแจ้งอาการป่วยก่อนกดบันทึกค่ะ',
        tone: 'yellow',
      });
      return;
    }
    const cleanSymptom = sickSymptom.trim();
    if (!cleanSymptom) {
      onShowAlert({
        icon: '🤒',
        title: 'กรุณาระบุอาการป่วย',
        message: 'เลือกอาการจากปุ่มด้านล่างหรือพิมพ์อาการของน้องก่อนบันทึกค่ะ',
        tone: 'yellow',
      });
      return;
    }

    onCreateSickReport({
      kid: selectedSickKid,
      symptom: cleanSymptom,
      details: sickDetails.trim() || 'แจ้งผ่านเมนูรหัส 004',
    });

    setSickKidId('');
    setSickSymptom('');
    setSickDetails('');
  };

  const activeMeta = QUICK_CODE_DIRECTORY_ITEMS.find((i) => i.code === activeCode);

  return (
    <div className="mx-auto max-w-4xl space-y-4 py-1 md:py-2" data-testid={`quick-code-view-${activeCode}`}>
      {/* Top Bar matching screenshot layout */}
      <section
        className="pastel-card rounded-[28px] border-2 bg-white/95 p-4 sm:p-5"
        style={{ borderColor: theme.frameBorder }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C4B43]">
            <span
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 font-bold"
              style={{
                backgroundColor: theme.softTint,
                borderColor: theme.frameBorder,
                color: theme.accentText,
              }}
            >
              <KeyRound className="h-3.5 w-3.5" /> PIN {activeCode}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#EBD8C3] bg-[#FFFDF9] px-3 py-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#70645D]" /> {formatTimeHMS(now)} น.
            </span>
            <span className="font-bold text-[#3B2F2A]">Barnhem Care &amp; Kids</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCode !== '000' && (
              <button
                type="button"
                onClick={() => onSelectCode('000')}
                data-testid="quick-back-to-000"
                className="pastel-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 border-[#EBD8C3] bg-[#FFF5BA] px-3.5 text-xs font-bold text-[#713F12] hover:brightness-[0.97]"
              >
                <span>📖 หน้ารวม 000</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              data-testid="quick-exit-home"
              className="pastel-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 border-[#EBD8C3] bg-white px-3.5 text-xs font-bold text-[#3B2F2A] hover:bg-[#FAF4EC]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{lang === 'th' ? 'กลับหน้าหลัก' : 'Back Home'}</span>
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-[#F3E8DC] pt-3">
          {activeCode === '000' ? (
            <>
              <h1 className="text-lg font-bold text-[#3B2F2A] sm:text-xl">
                📖 คู่มือรหัสลัด 001–004 (พิมพ์รหัสหน้าแรก หรือกดเปิดได้เลย)
              </h1>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'ทั้งหมด' },
                      { id: 'kids_shared', label: '👶 น้อง & ส่วนรวม' },
                      { id: 'logs_supplies', label: '📋 ประวัติ & เบิกของ' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDirCategory(tab.id)}
                      className={`min-h-[36px] rounded-full border px-3.5 text-xs font-bold transition-colors ${
                        dirCategory === tab.id
                          ? 'border-[#3B2F2A] bg-[#3B2F2A] text-white'
                          : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43] hover:bg-[#FAF4EC]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7D75]" />
                  <input
                    type="text"
                    value={dirSearch}
                    onChange={(e) => setDirSearch(e.target.value)}
                    placeholder="ค้นหารหัส / หัวข้อ..."
                    aria-label="ค้นหารหัสลัดหรือหัวข้อ"
                    className="min-h-[38px] w-full rounded-full border border-[#EBD8C3] bg-[#FFFDF9] pl-9 pr-3 text-xs font-medium text-[#3B2F2A] focus:border-[#3B2F2A] focus:outline-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex min-w-[54px] items-center justify-center rounded-full px-3 py-1 text-xs font-extrabold text-white tabular-nums"
                  style={{ backgroundColor: activeMeta?.badgeBg || '#3B2F2A' }}
                >
                  {activeCode}
                </span>
                <div>
                  <h1 className="text-lg font-bold text-[#3B2F2A] sm:text-xl">
                    {activeMeta?.emoji} {activeMeta?.titleTh}
                  </h1>
                  <p className="text-xs text-[#705F56]">{activeMeta?.subtitleTh}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== 000 DIRECTORY ==================== */}
      {activeCode === '000' && (
        <section className="space-y-2.5" data-testid="quick-directory-list">
          {filteredDirectoryItems.length === 0 ? (
            <div className="pastel-card rounded-[24px] border-2 border-[#EBD8C3] bg-white p-8 text-center text-sm text-[#705F56]">
              ไม่พบรหัสลัดที่ตรงกับคำค้นหาค่ะ
            </div>
          ) : (
            filteredDirectoryItems.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onSelectCode(item.code)}
                data-testid={`quick-dir-item-${item.code}`}
                className="pastel-btn flex w-full items-center justify-between gap-3 rounded-[22px] border-2 bg-white px-4 py-3.5 text-left transition-all hover:brightness-[0.98]"
                style={{ borderColor: item.borderColor }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="inline-flex min-w-[56px] shrink-0 items-center justify-center rounded-full px-3 py-1.5 text-xs font-extrabold text-white tabular-nums shadow-xs"
                    style={{ backgroundColor: item.badgeBg }}
                  >
                    {item.code}
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EBD8C3] bg-[#FFFDF9] text-xl">
                    {item.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#3B2F2A] sm:text-base">
                      {lang === 'th' ? item.titleTh : item.titleEn}
                    </div>
                    <div className="truncate text-xs text-[#705F56]">
                      {lang === 'th' ? item.subtitleTh : item.subtitleEn}
                    </div>
                  </div>
                </div>

                <span
                  className="inline-flex min-h-[36px] shrink-0 items-center rounded-xl border px-3.5 text-xs font-bold text-[#3B2F2A]"
                  style={{
                    backgroundColor: item.surfaceTint,
                    borderColor: item.borderColor,
                  }}
                >
                  เปิดดู →
                </span>
              </button>
            ))
          )}
        </section>
      )}

      {/* ==================== 001 KID ACTIVITY HISTORY ==================== */}
      {activeCode === '001' && (
        <div className="space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="pastel-card rounded-[20px] border-2 border-[#93C5FD] bg-[#EFF6FF] p-3.5">
              <div className="text-xs font-semibold text-[#1E3A8A]">รายการที่แสดง</div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#1E3A8A]">
                {logStats.total}
              </div>
            </div>
            <div className="pastel-card rounded-[20px] border-2 border-[#86EFAC] bg-[#ECFDF5] p-3.5">
              <div className="text-xs font-semibold text-[#065F46]">ดาวที่ได้รับรวม</div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#059669]">
                +{logStats.earned.toLocaleString()} ⭐
              </div>
            </div>
            <div className="pastel-card rounded-[20px] border-2 border-[#FDA4AF] bg-[#FFF1F2] p-3.5">
              <div className="text-xs font-semibold text-[#9F1239]">หัก / แลกใช้ดาว</div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#E11D48]">
                -{logStats.spent.toLocaleString()} ⭐
              </div>
            </div>
            <div className="pastel-card rounded-[20px] border-2 border-[#FCD34D] bg-[#FFFBEB] p-3.5">
              <div className="text-xs font-semibold text-[#92400E]">เช็คอินหน้าประตูวันนี้</div>
              <div className="tabular-nums mt-1 text-2xl font-bold text-[#D97706]">
                {logStats.todayDoorCount} ครั้ง
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <section className="pastel-card space-y-3 rounded-[24px] border-2 border-[#EBD8C3] bg-white p-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7D75]" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="ค้นหาชื่อน้อง / รายการ..."
                  className="min-h-[40px] w-full rounded-xl border border-[#EBD8C3] bg-[#FFFDF9] pl-9 pr-3 text-xs font-medium focus:border-[#3B2F2A] focus:outline-none"
                />
              </div>

              <select
                value={logKidFilter}
                onChange={(e) => setLogKidFilter(e.target.value)}
                aria-label="กรองตามชื่อน้อง"
                className="min-h-[40px] rounded-xl border border-[#EBD8C3] bg-[#FFFDF9] px-3 text-xs font-semibold text-[#3B2F2A]"
              >
                <option value="all">น้องทุกคน ({kids.length} คน)</option>
                {kids.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.emoji} {k.nickname} (กลุ่ม {k.ageGroup})
                  </option>
                ))}
              </select>

              <select
                value={logGroupFilter}
                onChange={(e) =>
                  setLogGroupFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as 1 | 2 | 3))
                }
                aria-label="กรองตามกลุ่ม"
                className="min-h-[40px] rounded-xl border border-[#EBD8C3] bg-[#FFFDF9] px-3 text-xs font-semibold text-[#3B2F2A]"
              >
                <option value="all">ทุกกลุ่มอายุ</option>
                <option value="1">กลุ่ม 1 (ประถม)</option>
                <option value="2">กลุ่ม 2 (มัธยม)</option>
                <option value="3">กลุ่ม 3 (วิทยาลัย)</option>
              </select>

              <select
                value={logKindFilter}
                onChange={(e) => setLogKindFilter(e.target.value as 'all' | KidActivityKind)}
                aria-label="กรองตามประเภทรายการ"
                className="min-h-[40px] rounded-xl border border-[#EBD8C3] bg-[#FFFDF9] px-3 text-xs font-semibold text-[#3B2F2A]"
              >
                <option value="all">ทุกประเภทรายการ</option>
                <option value="door_today">เช็คชื่อปุ่มหน้าประตูวันนี้</option>
                <option value="earn">รับดาวจากภารกิจ (+)</option>
                <option value="staff">พี่เลี้ยงมอบดาว (+)</option>
                <option value="spend">หักดาว / แลกของ (-)</option>
                <option value="penalty">บันทึกบทลงโทษ ⚖️</option>
              </select>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="rounded-2xl border border-[#F3E8DC] bg-[#FFFDF9] p-8 text-center">
                <History className="mx-auto h-8 w-8 text-[#B8A99E]" />
                <p className="mt-2 text-sm font-bold text-[#3B2F2A]">
                  ยังไม่มีประวัติรายการที่ตรงกับตัวกรอง
                </p>
                <p className="mt-0.5 text-xs text-[#705F56]">
                  เมื่อน้องๆ กดเช็คอินหน้าประตู รับดาวจากพี่เลี้ยง หรือมีบันทึกบทลงโทษ รายการจะแสดงที่นี่ทันทีค่ะ
                </p>
              </div>
            ) : (
              <div className="max-h-[480px] overflow-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="sticky top-0 border-b border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43]">
                      <th className="py-2.5 px-2">วันที่ / เวลา</th>
                      <th className="py-2.5 px-2">น้อง</th>
                      <th className="py-2.5 px-2">ประเภท</th>
                      <th className="py-2.5 px-2">รายละเอียด</th>
                      <th className="py-2.5 px-2 text-right">ผลลัพธ์</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((row) => (
                      <tr key={row.id} className="border-b border-[#F5ECE2] hover:bg-[#FFFDF9]">
                        <td className="tabular-nums whitespace-nowrap py-2.5 px-2 text-xs text-[#705F56]">
                          <div>{row.dateStr}</div>
                          <div className="text-[11px]">{row.timestamp}</div>
                        </td>
                        <td className="whitespace-nowrap py-2.5 px-2 font-bold text-[#3B2F2A]">
                          {row.kidEmoji} {row.kidNickname}
                          <span className="ml-1 text-[11px] font-normal text-[#705F56]">
                            (ก.{row.ageGroup})
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-2.5 px-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              row.kind === 'penalty'
                                ? 'bg-[#FADADD] text-[#9F1239]'
                                : row.kind === 'spend'
                                  ? 'bg-[#FFE4E6] text-[#BE123C]'
                                  : row.kind === 'staff'
                                    ? 'bg-[#FFF5BA] text-[#713F12]'
                                    : row.kind === 'door_today'
                                      ? 'bg-[#D4F0F0] text-[#114B43]'
                                      : 'bg-[#ECFDF5] text-[#059669]'
                            }`}
                          >
                            {row.kind === 'penalty'
                              ? '⚖️ บทลงโทษ'
                              : row.kind === 'spend'
                                ? '➖ หัก/ใช้ดาว'
                                : row.kind === 'staff'
                                  ? '🧑‍🏫 พี่เลี้ยงให้ดาว'
                                  : row.kind === 'door_today'
                                    ? '✅ เช็คอินวันนี้'
                                    : '⭐ รับดาว'}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-[#3B2F2A]">
                          <div className="font-medium">{row.label}</div>
                          {row.detailNote && (
                            <div className="text-[11px] text-[#9F1239]">{row.detailNote}</div>
                          )}
                        </td>
                        <td className="tabular-nums whitespace-nowrap py-2.5 px-2 text-right font-bold">
                          {row.kind === 'penalty' ? (
                            <span className="text-xs text-[#9F1239]">บันทึกโทษ</span>
                          ) : row.amount > 0 ? (
                            <span className="text-[#059669]">+{row.amount} ⭐</span>
                          ) : row.amount < 0 ? (
                            <span className="text-[#E11D48]">{row.amount} ⭐</span>
                          ) : (
                            <span className="text-xs text-[#0F766E]">✓ เสร็จแล้ว</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== 002 DUTY ROSTER ==================== */}
      {activeCode === '002' && (
        <div className="space-y-4">
          {/* Today's Highlight Strip */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="pastel-card rounded-[22px] border-2 border-[#86EFAC] bg-[#ECFDF5] p-4">
              <div className="text-xs font-bold text-[#065F46]">🧺 คิวซักผ้าวันนี้</div>
              <div className="mt-1 text-sm font-bold text-[#3B2F2A]">{laundry.labelTh}</div>
            </div>
            <div className="pastel-card rounded-[22px] border-2 border-[#FCD34D] bg-[#FFFBEB] p-4">
              <div className="text-xs font-bold text-[#92400E]">
                🍳 เวรครัววันนี้ ({todayKitchen?.dayLabelTh || ''})
              </div>
              <div className="mt-1 text-sm font-bold text-[#3B2F2A]">
                {todayKitchen ? todayKitchen.kidNames.join(' · ') : '—'}
              </div>
              <div className="mt-0.5 text-[11px] text-[#705F56]">{todayKitchen?.noteTh}</div>
            </div>
            <div
              className={`pastel-card rounded-[22px] border-2 p-4 ${
                todayTrash
                  ? 'border-[#FDA4AF] bg-[#FFF1F2]'
                  : 'border-[#EBD8C3] bg-[#FFFDF9]'
              }`}
            >
              <div
                className={`text-xs font-bold ${
                  todayTrash ? 'text-[#9F1239]' : 'text-[#5C4B43]'
                }`}
              >
                🗑️ เวรทิ้งขยะ (พ. / อา.)
              </div>
              {todayTrash ? (
                <>
                  <div className="mt-1 text-sm font-bold text-[#9F1239]">
                    วันนี้เวร {todayTrash.dayLabelTh}: {todayTrash.kidNames.join(' · ')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#9F1239]">
                    ⏰ {todayTrash.timeWindowTh}
                  </div>
                </>
              ) : (
                <div className="mt-1 text-xs font-semibold text-[#705F56]">
                  วันนี้ไม่มีรอบทิ้งขยะใหญ่ (มีทุกวันพุธและวันอาทิตย์ 17:30–18:30 น.)
                </div>
              )}
            </div>
          </section>

          {/* Tabs + Search */}
          <section className="pastel-card space-y-4 rounded-[24px] border-2 border-[#EBD8C3] bg-white p-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'today', label: '🌟 เวรวันนี้' },
                    { id: 'zones14', label: '🏡 วันหยุด 14 โซน' },
                    { id: 'kitchen', label: '🍳 เวรครัว จ–อา' },
                    { id: 'trash', label: '🗑️ ทิ้งขยะ พ./อา.' },
                  ] as const
                ).map((tItem) => (
                  <button
                    key={tItem.id}
                    type="button"
                    onClick={() => setDutyTab(tItem.id)}
                    className={`min-h-[36px] rounded-full border px-3.5 text-xs font-bold transition-colors ${
                      dutyTab === tItem.id
                        ? 'border-[#059669] bg-[#059669] text-white'
                        : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43] hover:bg-[#ECFDF5]'
                    }`}
                  >
                    {tItem.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7D75]" />
                <input
                  type="text"
                  value={dutySearch}
                  onChange={(e) => setDutySearch(e.target.value)}
                  placeholder="ค้นหาชื่อน้อง / โซน..."
                  className="min-h-[38px] w-full rounded-full border border-[#EBD8C3] bg-[#FFFDF9] pl-9 pr-3 text-xs font-medium focus:border-[#059669] focus:outline-none"
                />
              </div>
            </div>

            {/* Today's Snapshot Tab */}
            {dutyTab === 'today' && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[#86EFAC] bg-[#ECFDF5]/60 p-4">
                  <div className="text-sm font-bold text-[#065F46]">
                    📅 สรุปเวรประจำวันนี้ ({now.toLocaleDateString('th-TH', { weekday: 'long' })})
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#3B2F2A] sm:text-sm">
                    <li>• 🧺 คิวซักผ้า: <strong>{laundry.labelTh}</strong></li>
                    <li>
                      • 🍳 เวรห้องครัววันนี้: <strong>{todayKitchen?.kidNames.join(', ')}</strong> ({todayKitchen?.noteTh})
                    </li>
                    <li>
                      • 🗑️ เวรทิ้งขยะ:{' '}
                      {todayTrash ? (
                        <strong className="text-[#9F1239]">
                          {todayTrash.kidNames.join(', ')} ({todayTrash.timeWindowTh})
                        </strong>
                      ) : (
                        'ไม่มีรอบทิ้งขยะใหญ่ (มีทุกวันพุธและอาทิตย์)'
                      )}
                    </li>
                    {(dayOfWeek === 0 || dayOfWeek === 6) && (
                      <li>• 🏡 วันเสาร์–อาทิตย์: ตรวจเช็คทำความสะอาดครบทั้ง 14 โซนด้านล่างค่ะ</li>
                    )}
                  </ul>
                </div>
              </div>
            )}

            {/* 14 Holiday Zones */}
            {(dutyTab === 'all' || dutyTab === 'zones14') && (
              <div>
                <h2 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#3B2F2A] sm:text-base">
                  <CalendarDays className="h-4 w-4 text-[#059669]" />
                  <span>ตารางเวรวันหยุด 14 โซน ({filteredZones14.length} โซน)</span>
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {filteredZones14.map((zone) => (
                    <div
                      key={zone.zoneNumber}
                      className="rounded-2xl border border-[#EBD8C3] bg-[#FFFDF9] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-bold text-[#3B2F2A]">{zone.zoneNameTh}</div>
                        <span className="shrink-0 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#059669]">
                          {zone.kidNames.join(' · ')}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#705F56]">{zone.tasksTh}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weekly Kitchen Duty */}
            {(dutyTab === 'all' || dutyTab === 'kitchen') && (
              <div>
                <h2 className="mb-2.5 text-sm font-bold text-[#3B2F2A] sm:text-base">
                  🍳 ตารางเวรห้องครัวรายวัน (จันทร์–อาทิตย์)
                </h2>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {filteredKitchen.map((k) => {
                    const isToday = k.dayIndex === dayOfWeek;
                    return (
                      <div
                        key={k.dayIndex}
                        className={`rounded-2xl border p-3 ${
                          isToday
                            ? 'border-[#D97706] bg-[#FFFBEB]'
                            : 'border-[#EBD8C3] bg-[#FFFDF9]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#3B2F2A]">
                            {k.dayLabelTh} {isToday ? '· ⭐ วันนี้' : ''}
                          </span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#92400E] border border-[#FCD34D]">
                            {k.kidNames.join(' · ')}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#705F56]">{k.noteTh}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Wed/Sun Trash Duty */}
            {(dutyTab === 'all' || dutyTab === 'trash') && (
              <div>
                <h2 className="mb-2.5 text-sm font-bold text-[#3B2F2A] sm:text-base">
                  🗑️ ตารางเวรทิ้งขยะ (ทุกวันพุธ &amp; วันอาทิตย์)
                </h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {filteredTrash.map((tr) => {
                    const isToday = tr.dayIndex === dayOfWeek;
                    return (
                      <div
                        key={tr.dayIndex}
                        className={`rounded-2xl border p-3.5 ${
                          isToday
                            ? 'border-[#E11D48] bg-[#FFF1F2]'
                            : 'border-[#EBD8C3] bg-[#FFFDF9]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#3B2F2A]">
                            {tr.dayLabelTh} · {tr.timeWindowTh} {isToday ? '· ⭐ วันนี้' : ''}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-bold text-[#9F1239]">
                          ผู้รับผิดชอบ: {tr.kidNames.join(' · ')}
                        </div>
                        <p className="mt-1 text-xs text-[#705F56]">{tr.tasksTh}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== 003 SUPPLY REQUEST & RECEIPT FOLDER ==================== */}
      {activeCode === '003' && (
        <div className="space-y-4">
          <section className="pastel-card rounded-[24px] border-2 border-[#FCD34D] bg-white p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSupplyMode('request')}
                data-testid="supply-tab-request"
                className={`pastel-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-4 text-xs font-bold ${
                  supplyMode === 'request'
                    ? 'border-[#D97706] bg-[#FFF5BA] text-[#713F12]'
                    : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43]'
                }`}
              >
                <Package className="h-4 w-4" />
                <span>ส่งคำขอเบิกของใช้</span>
              </button>
              <button
                type="button"
                onClick={() => setSupplyMode('receipt')}
                data-testid="supply-tab-receipt"
                className={`pastel-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-4 text-xs font-bold ${
                  supplyMode === 'receipt'
                    ? 'border-[#D97706] bg-[#FEF08A] text-[#713F12]'
                    : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43]'
                }`}
              >
                <FolderOpen className="h-4 w-4" />
                <span>📁 แฟ้มเหลืองส่งรูปใบเสร็จ (ย่อขนาดอัตโนมัติ)</span>
              </button>
            </div>

            <form onSubmit={handleSubmitSupplyForm} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">
                  {supplyMode === 'receipt' ? 'ชื่อผู้ส่งใบเสร็จ' : 'ชื่อผู้ขอเบิก'}
                </label>
                <input
                  type="text"
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="เช่น พี่เอก / น้องกวาง / น้องเสือ"
                  data-testid="supply-requester-input"
                  className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#D97706] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">หมวดหมู่</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm"
                >
                  {SUPPLY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">
                  {supplyMode === 'receipt' ? 'ชื่อร้านค้า / รายการในใบเสร็จ' : 'ชื่อของใช้ที่ขอเบิก'}
                </label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder={
                    supplyMode === 'receipt'
                      ? 'เช่น เซเว่น / น้ำยาล้างจาน + ทิชชู่'
                      : 'เช่น น้ำยาล้างจาน, ผงซักฟอก, ทิชชู่'
                  }
                  data-testid="supply-item-input"
                  className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#D97706] focus:outline-none"
                />
              </div>

              {supplyMode === 'request' ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">จำนวน / หน่วย</label>
                  <input
                    type="text"
                    value={itemQuantity}
                    onChange={(e) => setItemQuantity(e.target.value)}
                    placeholder="เช่น 2 ขวด, 1 แพ็ค"
                    data-testid="supply-quantity-input"
                    className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#D97706] focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">ยอดเงินตามใบเสร็จ (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={itemAmountStr}
                    onChange={(e) => setItemAmountStr(e.target.value)}
                    placeholder="เช่น 245"
                    data-testid="supply-amount-input"
                    className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#D97706] focus:outline-none"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">หมายเหตุเพิ่มเติม</label>
                <input
                  type="text"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)"
                  className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#D97706] focus:outline-none"
                />
              </div>

              {supplyMode === 'receipt' && (
                <div className="rounded-2xl border-2 border-[#FACC15] bg-[#FEFCE8] p-4 sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#854D0E]">
                        📁 แฟ้มเหลืองส่งรูปใบเสร็จ (ระบบย่อขนาดไฟล์อัตโนมัติ &lt; 120 KB)
                      </div>
                      <div className="text-[11px] text-[#713F12]">
                        ถ่ายรูปหรืออัปโหลดใบเสร็จ ภาพจะถูกบีบอัดให้อ่านชัดและประหยัดพื้นที่อัตโนมัติ
                      </div>
                    </div>
                    <label className="pastel-btn inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#D97706] bg-white px-4 text-xs font-bold text-[#92400E] hover:bg-[#FFFBEB]">
                      <Upload className="h-4 w-4" />
                      <span>{isCompressingReceipt ? 'กำลังย่อขนาด...' : 'เลือกรูปใบเสร็จ'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {receiptBase64 && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#FDE047] bg-white p-2.5">
                      <img
                        src={receiptBase64}
                        alt="ตัวอย่างใบเสร็จที่ย่อขนาดแล้ว"
                        className="h-16 w-16 rounded-lg border border-[#EBD8C3] object-cover"
                      />
                      <div className="min-w-0 flex-1 text-xs">
                        <div className="font-bold text-[#059669]">
                          ✓ ย่อขนาดไฟล์ใบเสร็จอัตโนมัติเรียบร้อย ({receiptKb} KB)
                        </div>
                        <div className="text-[#705F56]">พร้อมบันทึกลงแฟ้มเหลืองและซิงก์ระบบกลางค่ะ</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setReceiptBase64('');
                          setReceiptKb(null);
                        }}
                        className="rounded-lg border border-[#EBD8C3] px-2.5 py-1 text-xs font-semibold text-[#9F1239]"
                      >
                        ลบรูป
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                data-testid="supply-submit-btn"
                className="pastel-btn inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[18px] bg-[#D97706] px-5 text-sm font-bold text-white hover:brightness-[0.95] sm:col-span-2"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {supplyMode === 'receipt'
                    ? '📁 บันทึกรูปใบเสร็จลงแฟ้มเหลือง'
                    : '📦 ส่งคำขอเบิกของใช้'}
                </span>
              </button>
            </form>
          </section>

          {/* List of Supply Requests & Receipts */}
          <section className="pastel-card rounded-[24px] border-2 border-[#EBD8C3] bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#3B2F2A]">
                📋 รายการขอเบิก &amp; แฟ้มใบเสร็จ ({filteredSupplyRequests.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'request', label: '📦 คำขอเบิกของ' },
                    { id: 'receipt', label: '📁 แฟ้มใบเสร็จ' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSupplyFilter(f.id)}
                    className={`min-h-[34px] rounded-full border px-3 text-xs font-bold ${
                      supplyFilter === f.id
                        ? 'border-[#3B2F2A] bg-[#3B2F2A] text-white'
                        : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#5C4B43]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredSupplyRequests.length === 0 ? (
              <div className="rounded-2xl border border-[#F3E8DC] bg-[#FFFDF9] p-6 text-center text-xs text-[#705F56]">
                ยังไม่มีคำขอเบิกของใช้หรือใบเสร็จในระบบค่ะ
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSupplyRequests.map((req) => (
                  <div
                    key={req.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                      req.entryType === 'receipt'
                        ? 'border-[#FDE047] bg-[#FEFCE8]/70'
                        : 'border-[#EBD8C3] bg-[#FFFDF9]'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      {req.receiptImageBase64 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewReceiptImg({
                              title: req.itemName,
                              src: req.receiptImageBase64!,
                            })
                          }
                          className="shrink-0 overflow-hidden rounded-xl border-2 border-[#FACC15] bg-white"
                          title="กดดูรูปใบเสร็จ"
                        >
                          <img
                            src={req.receiptImageBase64}
                            alt={req.itemName}
                            className="h-14 w-14 object-cover"
                          />
                        </button>
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#EBD8C3] bg-white text-xl">
                          {req.entryType === 'receipt' ? '📁' : '📦'}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-[#3B2F2A]">{req.itemName}</span>
                          <span className="rounded-full border border-[#EBD8C3] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5C4B43]">
                            {req.category}
                          </span>
                          {req.amountThb !== undefined && (
                            <span className="tabular-nums rounded-full bg-[#FFF5BA] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                              {req.amountThb.toLocaleString()} ฿
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-[#705F56]">
                          ผู้ส่ง: <strong>{req.requesterName}</strong> · จำนวน: {req.quantity} ·{' '}
                          <span className="tabular-nums">
                            {req.dateStr} {req.createdAt}
                          </span>
                        </div>
                        {req.note && <div className="mt-0.5 text-xs text-[#5C4B43]">{req.note}</div>}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {req.status === 'fulfilled' ? (
                        <span className="rounded-xl bg-[#D4F0F0] px-3 py-1.5 text-xs font-bold text-[#134E4A]">
                          ✅ ดำเนินการเรียบร้อย
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPendingSupplyApprove({ req, nextStatus: 'fulfilled' });
                            setSupplyPinInput('');
                            setShowSupplyPin(false);
                          }}
                          className="pastel-btn min-h-[36px] rounded-xl border border-[#D97706] bg-[#FFF5BA] px-3 text-xs font-bold text-[#713F12] hover:brightness-[0.97]"
                        >
                          ✅ พี่เลี้ยงอนุมัติ/รับแล้ว
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== 004 SICK REPORT ==================== */}
      {activeCode === '004' && (
        <div className="space-y-4">
          <section className="pastel-card rounded-[24px] border-2 border-[#FDA4AF] bg-white p-5">
            <form onSubmit={handleSubmitSickReport} className="space-y-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#3B2F2A]">
                  <HeartPulse className="h-4 w-4 text-[#E11D48]" />
                  <span>1. เลือกชื่อน้องที่แจ้งเจ็บป่วย ({kids.length} คน)</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {kids.map((kid) => {
                    const isSelected = sickKidId === kid.id;
                    const alreadySick = Boolean(kid.dailyProgress?.isSickToday);
                    return (
                      <button
                        key={kid.id}
                        type="button"
                        onClick={() => setSickKidId(kid.id)}
                        data-testid={`sick-kid-btn-${kid.id}`}
                        className={`pastel-btn flex min-h-[44px] items-center justify-between gap-1.5 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-colors ${
                          isSelected
                            ? 'border-[#E11D48] bg-[#FFE4E6] text-[#9F1239]'
                            : alreadySick
                              ? 'border-[#FDA4AF] bg-[#FFF1F2] text-[#9F1239]'
                              : 'border-[#EBD8C3] bg-[#FFFDF9] text-[#3B2F2A] hover:bg-[#FFF5F7]'
                        }`}
                      >
                        <span className="truncate">
                          {kid.emoji} {kid.nickname}
                        </span>
                        {alreadySick && <span className="shrink-0 text-[11px]">🤒</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-bold text-[#3B2F2A]">
                  2. อาการป่วย
                </label>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {SYMPTOM_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSickSymptom(preset)}
                      className={`min-h-[34px] rounded-full border px-3 text-xs font-bold transition-colors ${
                        sickSymptom === preset
                          ? 'border-[#E11D48] bg-[#E11D48] text-white'
                          : 'border-[#FDA4AF] bg-[#FFF1F2] text-[#9F1239] hover:bg-[#FFE4E6]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={sickSymptom}
                  onChange={(e) => setSickSymptom(e.target.value)}
                  placeholder="หรือพิมพ์อาการของน้อง..."
                  data-testid="sick-symptom-input"
                  className="min-h-[44px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#3B2F2A]">
                  3. รายละเอียดเพิ่มเติม / ยาที่ทานแล้ว (ไม่บังคับ)
                </label>
                <input
                  type="text"
                  value={sickDetails}
                  onChange={(e) => setSickDetails(e.target.value)}
                  placeholder="เช่น วัดไข้ได้ 38.2 องศา ทานพาราแล้วเมื่อ 08:00 น."
                  data-testid="sick-details-input"
                  className="min-h-[42px] w-full rounded-xl border-2 border-[#EBD8C3] bg-[#FFFDF9] px-3 text-sm focus:border-[#E11D48] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                data-testid="sick-submit-btn"
                className="pastel-btn inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[18px] bg-[#E11D48] px-5 text-sm font-bold text-white hover:brightness-[0.95]"
              >
                <span>🤒 บันทึกแจ้งเจ็บป่วย (ยกเว้นค่าปรับสายวันนี้ทันที)</span>
              </button>
            </form>
          </section>

          {/* Active Sick List */}
          <section className="pastel-card rounded-[24px] border-2 border-[#EBD8C3] bg-white p-5">
            <h2 className="mb-3 text-base font-bold text-[#3B2F2A]">
              🏥 รายการน้องที่กำลังแจ้งป่วย ({activeSickReports.length})
            </h2>
            {activeSickReports.length === 0 ? (
              <div className="rounded-2xl bg-[#D4F0F0]/50 p-4 text-xs font-semibold text-[#134E4A]">
                วันนี้ไม่มีน้องแจ้งป่วยค่ะ ทุกคนแข็งแรงสดใส ✓
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeSickReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FDA4AF] bg-[#FFF1F2]/70 p-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#9F1239]">
                        🤒 {rep.kidNickname} · {rep.symptom}
                      </div>
                      <div className="mt-0.5 text-xs text-[#5C4B43]">
                        {rep.details} · <span className="tabular-nums">{rep.dateStr} {rep.reportedAt}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingSickResolve(rep);
                        setSickResolvePin('');
                        setShowSickResolvePin(false);
                      }}
                      className="pastel-btn min-h-[38px] rounded-xl bg-[#D4F0F0] px-3.5 text-xs font-bold text-[#134E4A] hover:bg-[#BAE6E6]"
                    >
                      ✅ หายป่วยแล้ว (PIN พี่เลี้ยง)
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Receipt Preview Modal */}
      {previewReceiptImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ดูรูปใบเสร็จ"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="pastel-card w-full max-w-lg space-y-3 rounded-[28px] border-2 border-[#FACC15] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#3B2F2A]">📁 {previewReceiptImg.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewReceiptImg(null)}
                aria-label="ปิดหน้าต่างรูปใบเสร็จ"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EBD8C3] text-[#3B2F2A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewReceiptImg.src}
              alt={previewReceiptImg.title}
              className="max-h-[70vh] w-full rounded-2xl border border-[#EBD8C3] object-contain"
            />
          </div>
        </div>
      )}

      {/* Staff PIN Approval Modal for 003 Supply Request */}
      {pendingSupplyApprove && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันอนุมัติรายการเบิกของใช้"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = onUpdateSupplyRequestStatusWithPin({
                requestId: pendingSupplyApprove.req.id,
                nextStatus: pendingSupplyApprove.nextStatus,
                staffPin: supplyPinInput,
              });
              if (res.ok) {
                setPendingSupplyApprove(null);
                setSupplyPinInput('');
              }
            }}
            className="pastel-card w-full max-w-sm space-y-4 rounded-[28px] border-2 border-[#EBD8C3] bg-[#FFFDF9] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#3B2F2A]">
                🧑‍🏫 พี่เลี้ยงยืนยันรายการเบิก/ใบเสร็จ
              </h3>
              <button
                type="button"
                onClick={() => setPendingSupplyApprove(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EBD8C3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#5C4B43]">
              รายการ: <strong>{pendingSupplyApprove.req.itemName}</strong> (ผู้ส่ง:{' '}
              {pendingSupplyApprove.req.requesterName})
            </p>
            <div className="relative">
              <input
                type={showSupplyPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={supplyPinInput}
                onChange={(e) => setSupplyPinInput(e.target.value)}
                placeholder="PIN พี่เลี้ยง / ผู้สร้าง 4 หลัก"
                className="min-h-[46px] w-full rounded-xl border-2 border-[#EBD8C3] bg-white px-12 text-center text-lg font-bold tracking-[0.35em]"
              />
              <button
                type="button"
                onClick={() => setShowSupplyPin((p) => !p)}
                aria-label={showSupplyPin ? 'ซ่อนรหัส PIN' : 'แสดงรหัส PIN'}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#5C4B43]"
              >
                {showSupplyPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              className="pastel-btn inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#3B2F2A] text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" /> ยืนยันดำเนินการแล้ว
            </button>
          </form>
        </div>
      )}

      {/* Staff PIN Resolve Modal for 004 Sick Report */}
      {pendingSickResolve && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันปิดเคสอาการป่วย"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = onResolveSickWithPin({
                reportId: pendingSickResolve.id,
                kidId: pendingSickResolve.kidId,
                staffPin: sickResolvePin,
              });
              if (res.ok) {
                setPendingSickResolve(null);
                setSickResolvePin('');
              }
            }}
            className="pastel-card w-full max-w-sm space-y-4 rounded-[28px] border-2 border-[#EBD8C3] bg-[#FFFDF9] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#3B2F2A]">💚 ยืนยันน้องหายป่วยแล้ว</h3>
              <button
                type="button"
                onClick={() => setPendingSickResolve(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EBD8C3]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#5C4B43]">
              น้อง <strong>{pendingSickResolve.kidNickname}</strong> ({pendingSickResolve.symptom})
            </p>
            <div className="relative">
              <input
                type={showSickResolvePin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={sickResolvePin}
                onChange={(e) => setSickResolvePin(e.target.value)}
                placeholder="PIN พี่เลี้ยง / ผู้สร้าง 4 หลัก"
                className="min-h-[46px] w-full rounded-xl border-2 border-[#EBD8C3] bg-white px-12 text-center text-lg font-bold tracking-[0.35em]"
              />
              <button
                type="button"
                onClick={() => setShowSickResolvePin((p) => !p)}
                aria-label={showSickResolvePin ? 'ซ่อนรหัส PIN' : 'แสดงรหัส PIN'}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#5C4B43]"
              >
                {showSickResolvePin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              className="pastel-btn inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#059669] text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" /> ยืนยันหายป่วยแล้ว
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
