import { DoorCommandConfig, Member, QuickCodeId } from '../types/barnhem';

export type QuickDirectoryCategory = 'all' | 'kids_shared' | 'logs_supplies';

export interface QuickCodeDirectoryItem {
  code: Exclude<QuickCodeId, '000'>;
  emoji: string;
  titleTh: string;
  titleEn: string;
  subtitleTh: string;
  subtitleEn: string;
  category: Exclude<QuickDirectoryCategory, 'all'>;
  badgeBg: string;
  borderColor: string;
  surfaceTint: string;
}

export const QUICK_CODE_DIRECTORY_ITEMS: QuickCodeDirectoryItem[] = [
  {
    code: '001',
    emoji: '📋',
    titleTh: 'ประวัติบันทึกการทำรายการของเด็ก',
    titleEn: 'Children Activity & Star History',
    subtitleTh: 'ดูประวัติการเช็คชื่อ รับดาว หักดาว ย้อนหลัง',
    subtitleEn: 'Review check-in logs, star rewards, deductions, and penalties',
    category: 'logs_supplies',
    badgeBg: '#0B63CE',
    borderColor: '#93C5FD',
    surfaceTint: '#EFF6FF',
  },
  {
    code: '002',
    emoji: '📅',
    titleTh: 'เช็คตารางเวรเด็กทั้งหมด',
    titleEn: 'All Children Duty Roster',
    subtitleTh: 'เวรรายวัน · วันหยุด 14 โซน · ครัว · ทิ้งขยะ พ./อา. · คิวซักผ้า',
    subtitleEn: 'Daily chores · 14 holiday zones · kitchen · Wed/Sun trash · laundry',
    category: 'kids_shared',
    badgeBg: '#059669',
    borderColor: '#86EFAC',
    surfaceTint: '#ECFDF5',
  },
  {
    code: '003',
    emoji: '📦',
    titleTh: 'ขอเบิกของใช้ & แฟ้มส่งใบเสร็จ',
    titleEn: 'Supply Request & Receipt Folder',
    subtitleTh: 'ส่งคำขอเบิกของใช้ + แฟ้มเหลืองส่งรูปใบเสร็จแบบย่อขนาดไฟล์อัตโนมัติ',
    subtitleEn: 'Submit supply requests + yellow folder receipt upload with auto-compression',
    category: 'logs_supplies',
    badgeBg: '#D97706',
    borderColor: '#FCD34D',
    surfaceTint: '#FFFBEB',
  },
  {
    code: '004',
    emoji: '🤒',
    titleTh: 'แจ้งเจ็บป่วย',
    titleEn: 'Report Child Illness',
    subtitleTh: 'บันทึกอาการป่วยของน้องๆ เพื่อแจ้งพี่เลี้ยงและยกเว้นค่าปรับสายวันนี้',
    subtitleEn: 'Log child illness symptoms for staff care and automatic late-fine waiver',
    category: 'kids_shared',
    badgeBg: '#E11D48',
    borderColor: '#FDA4AF',
    surfaceTint: '#FFF1F2',
  },
];

export interface HolidayZoneDuty {
  zoneNumber: number;
  zoneNameTh: string;
  tasksTh: string;
  kidNames: string[];
}

export const BARNHEM_HOLIDAY_14_ZONES: HolidayZoneDuty[] = [
  {
    zoneNumber: 1,
    zoneNameTh: 'โซน 1 · ห้องโถง & ห้องนั่งเล่น',
    tasksTh: 'กวาด-ถูพื้น จัดหมอนอิง โซฟา และเช็ดโต๊ะกลาง',
    kidNames: ['กวาง', 'เก้า'],
  },
  {
    zoneNumber: 2,
    zoneNameTh: 'โซน 2 · ห้องทานข้าว',
    tasksTh: 'เช็ดโต๊ะอาหารทุกตัว กวาด-ถู และจัดเก้าอี้ให้เป็นระเบียบ',
    kidNames: ['แบงค์', 'บาส'],
  },
  {
    zoneNumber: 3,
    zoneNameTh: 'โซน 3 · ห้องครัว & เคาน์เตอร์ล้างจาน',
    tasksTh: 'เช็ดเตา ซิงค์ล้างจาน กวาด-ถูพื้นครัว',
    kidNames: ['ใบเตย', 'ลีโอ'],
  },
  {
    zoneNumber: 4,
    zoneNameTh: 'โซน 4 · ห้องน้ำชั้นล่าง',
    tasksTh: 'ขัดโถสุขภัณฑ์ อ่างล้างหน้า กระจก และล้างพื้น',
    kidNames: ['ยิ้ม'],
  },
  {
    zoneNumber: 5,
    zoneNameTh: 'โซน 5 · ห้องน้ำชั้นบน (ฝั่งหญิง)',
    tasksTh: 'ล้างพื้นห้องน้ำ เช็ดกระจก และเติมสบู่/ทิชชู่',
    kidNames: ['ฟ้า', 'หยก'],
  },
  {
    zoneNumber: 6,
    zoneNameTh: 'โซน 6 · ห้องน้ำชั้นบน (ฝั่งชาย)',
    tasksTh: 'ขัดพื้น โถสุขภัณฑ์ และจัดวางถังน้ำให้เรียบร้อย',
    kidNames: ['แน็ก', 'เพชร'],
  },
  {
    zoneNumber: 7,
    zoneNameTh: 'โซน 7 · โถงบันได & ราวบันได',
    tasksTh: 'กวาด-ถูขั้นบันได เช็ดฝุ่นราวบันไดทุกชั้น',
    kidNames: ['แตงโม'],
  },
  {
    zoneNumber: 8,
    zoneNameTh: 'โซน 8 · ห้องอ่านหนังสือ & ทำการบ้าน',
    tasksTh: 'จัดชั้นหนังสือ เช็ดโต๊ะคอม และกวาด-ถูพื้น',
    kidNames: ['ฟา'],
  },
  {
    zoneNumber: 9,
    zoneNameTh: 'โซน 9 · ลานซักล้าง & เครื่องซักผ้า',
    tasksTh: 'เช็ดเครื่องซักผ้า ล้างท่อระบายน้ำ และจัดตะกร้าผ้า',
    kidNames: ['เสือ'],
  },
  {
    zoneNumber: 10,
    zoneNameTh: 'โซน 10 · ราวตากผ้า & ลานแดด',
    tasksTh: 'เก็บไม้แขวนเสื้อ กวาดลานตากผ้า และจัดโซนรองเท้าแตะ',
    kidNames: ['โบว์'],
  },
  {
    zoneNumber: 11,
    zoneNameTh: 'โซน 11 · ระเบียงหน้าบ้าน & ตู้รองเท้า',
    tasksTh: 'จัดรองเท้าใส่ชั้น กวาดใบไม้ และเช็ดประตูกระจก',
    kidNames: ['เก้า', 'บาส'],
  },
  {
    zoneNumber: 12,
    zoneNameTh: 'โซน 12 · สนามหญ้า & หน้าประตูบ้าน',
    tasksTh: 'เก็บขยะ กวาดใบไม้ รดน้ำต้นไม้รอบบ้าน',
    kidNames: ['ลีโอ', 'เพชร'],
  },
  {
    zoneNumber: 13,
    zoneNameTh: 'โซน 13 · ห้องเก็บของ & ชั้นอุปกรณ์',
    tasksTh: 'จัดเรียงอุปกรณ์ทำความสะอาด น้ำยา และกล่องเก็บของ',
    kidNames: ['กวาง', 'ใบเตย'],
  },
  {
    zoneNumber: 14,
    zoneNameTh: 'โซน 14 · จุดคัดแยกขยะ & ล้างถังขยะ',
    tasksTh: 'แยกขวดพลาสติก มัดปากถุงขยะ ล้างถังขยะและผึ่งแดด',
    kidNames: ['แบงค์', 'แน็ก'],
  },
];

export interface WeeklyKitchenDuty {
  dayIndex: number; // 0=Sun..6=Sat
  dayLabelTh: string;
  dayShortTh: string;
  kidNames: string[];
  noteTh: string;
}

export const BARNHEM_KITCHEN_WEEKLY_DUTY: WeeklyKitchenDuty[] = [
  {
    dayIndex: 1,
    dayLabelTh: 'วันจันทร์',
    dayShortTh: 'จ.',
    kidNames: ['กวาง', 'เก้า'],
    noteTh: 'จัดโต๊ะอาหารเย็น ล้างจานรวม และเช็ดเคาน์เตอร์',
  },
  {
    dayIndex: 2,
    dayLabelTh: 'วันอังคาร',
    dayShortTh: 'อ.',
    kidNames: ['แบงค์', 'บาส'],
    noteTh: 'จัดโต๊ะอาหารเย็น ล้างจานรวม และเช็ดเตา',
  },
  {
    dayIndex: 3,
    dayLabelTh: 'วันพุธ',
    dayShortTh: 'พ.',
    kidNames: ['ใบเตย', 'ลีโอ'],
    noteTh: 'ล้างจานรวม เก็บเศษอาหาร และเช็ดซิงค์',
  },
  {
    dayIndex: 4,
    dayLabelTh: 'วันพฤหัสบดี',
    dayShortTh: 'พฤ.',
    kidNames: ['ยิ้ม', 'เพชร'],
    noteTh: 'จัดโต๊ะอาหารเย็น ล้างหม้อ-จาน และถูพื้นครัว',
  },
  {
    dayIndex: 5,
    dayLabelTh: 'วันศุกร์',
    dayShortTh: 'ศ.',
    kidNames: ['ฟ้า', 'หยก'],
    noteTh: 'ล้างจานรวม เก็บอุปกรณ์ และเช็ดโต๊ะอาหาร',
  },
  {
    dayIndex: 6,
    dayLabelTh: 'วันเสาร์ (Free Day)',
    dayShortTh: 'ส.',
    kidNames: ['แตงโม', 'แน็ก', 'ฟา'],
    noteTh: 'ช่วยเตรียมมื้อกลางวัน/เย็น และเคลียร์ครัวรอบค่ำ',
  },
  {
    dayIndex: 0,
    dayLabelTh: 'วันอาทิตย์',
    dayShortTh: 'อา.',
    kidNames: ['เสือ', 'โบว์'],
    noteTh: 'ล้างทำความสะอาดตู้เย็น เตา และจัดครัวรับสัปดาห์ใหม่',
  },
];

export interface TrashDutySchedule {
  dayIndex: 3 | 0; // Wednesday (3) & Sunday (0)
  dayLabelTh: string;
  timeWindowTh: string;
  kidNames: string[];
  tasksTh: string;
}

export const BARNHEM_TRASH_DUTY: TrashDutySchedule[] = [
  {
    dayIndex: 3,
    dayLabelTh: 'วันพุธ',
    timeWindowTh: '17:30–18:30 น.',
    kidNames: ['แบงค์', 'แน็ก', 'เก้า', 'บาส'],
    tasksTh: 'รวบรวมถุงขยะทุกห้อง มัดปากถุง และนำออกวางจุดรถขยะหน้าบ้าน',
  },
  {
    dayIndex: 0,
    dayLabelTh: 'วันอาทิตย์',
    timeWindowTh: '17:30–18:30 น.',
    kidNames: ['เสือ', 'ลีโอ', 'เพชร', 'ใบเตย'],
    tasksTh: 'เก็บขยะรอบบ้าน คัดแยกขวด/กระป๋อง ล้างถังขยะและใส่ถุงใหม่',
  },
];

export type KidActivityKind = 'earn' | 'staff' | 'spend' | 'penalty' | 'door_today';

export interface KidActivityLogRow {
  id: string;
  kidId: string;
  kidNickname: string;
  kidEmoji: string;
  ageGroup: number;
  dateStr: string;
  timestamp: string;
  kind: KidActivityKind;
  label: string;
  amount: number; // positive, negative, or 0 for penalty/door check-in
  detailNote?: string;
}

export function buildKidActivityLogs(
  kids: Member[],
  doorCommands: DoorCommandConfig[],
  todayStr: string
): KidActivityLogRow[] {
  const rows: KidActivityLogRow[] = [];
  const cmdMap = new Map(doorCommands.map((c) => [c.id, c]));

  for (const kid of kids) {
    const group = kid.ageGroup || 1;
    const emoji = kid.emoji || '🌟';

    for (const tx of kid.starHistory || []) {
      const kind: KidActivityKind =
        tx.amount < 0 ? 'spend' : tx.type === 'staff' ? 'staff' : 'earn';
      rows.push({
        id: `tx_${kid.id}_${tx.id}`,
        kidId: kid.id,
        kidNickname: kid.nickname,
        kidEmoji: emoji,
        ageGroup: group,
        dateStr: tx.dateStr,
        timestamp: tx.timestamp,
        kind,
        label: tx.label,
        amount: tx.amount,
      });
    }

    for (const pen of kid.penalties || []) {
      rows.push({
        id: `pen_${kid.id}_${pen.id}`,
        kidId: kid.id,
        kidNickname: kid.nickname,
        kidEmoji: emoji,
        ageGroup: group,
        dateStr: pen.dateStr,
        timestamp: '—',
        kind: 'penalty',
        label: pen.reason,
        amount: 0,
        detailNote: [
          pen.fineThb > 0 ? `ปรับ ${pen.fineThb} ฿` : '',
          pen.freeDayDeducted ? `หัก Free Day ${pen.freeDayDeducted} วัน` : '',
          pen.phoneRestrictedUntil ? pen.phoneRestrictedUntil : '',
          pen.resolved ? 'เคลียร์แล้ว' : 'ยังไม่เคลียร์',
        ]
          .filter(Boolean)
          .join(' · '),
      });
    }

    if (kid.dailyProgress?.dateStr === todayStr && kid.dailyProgress.completedCommandIds?.length) {
      for (const cmdId of kid.dailyProgress.completedCommandIds) {
        const cmd = cmdMap.get(cmdId);
        rows.push({
          id: `door_${kid.id}_${cmdId}_${todayStr}`,
          kidId: kid.id,
          kidNickname: kid.nickname,
          kidEmoji: emoji,
          ageGroup: group,
          dateStr: todayStr,
          timestamp: 'วันนี้',
          kind: 'door_today',
          label: cmd ? `${cmd.emoji} เช็คอิน: ${cmd.titleTh}` : `เช็คอินคำสั่ง ${cmdId}`,
          amount: cmd?.rewardStars || 0,
        });
      }
    }
  }

  rows.sort((a, b) => {
    const dateCmp = b.dateStr.localeCompare(a.dateStr);
    if (dateCmp !== 0) return dateCmp;
    return b.timestamp.localeCompare(a.timestamp);
  });

  return rows;
}
