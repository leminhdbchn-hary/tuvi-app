/* Tử vi engine: âm lịch (thuật toán Hồ Ngọc Đức) + an sao theo trường phái Việt Nam (Thái Thứ Lang) */
(function (root) {
  const F = Math.floor, PI = Math.PI;
  // ---------- Âm lịch ----------
  function jdFromDate(dd, mm, yy) {
    const a = F((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + F((153 * m + 2) / 5) + 365 * y + F(y / 4) - F(y / 100) + F(y / 400) - 32045;
    if (jd < 2299161) jd = dd + F((153 * m + 2) / 5) + 365 * y + F(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = F((4 * a + 3) / 146097); c = a - F(b * 146097 / 4); }
    else { b = 0; c = jd + 32082; }
    const d = F((4 * c + 3) / 1461), e = c - F(1461 * d / 4), m = F((5 * e + 2) / 153);
    return [e - F((153 * m + 2) / 5) + 1, m + 3 - 12 * F(m / 10), b * 100 + d - 4800 + F(m / 10)];
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const Fm = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * Fm) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * Fm + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * Fm - M)) - 0.0006 * Math.sin(dr * (2 * Fm + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * Fm - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    let deltat;
    if (T < -11) deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    else deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  const getNewMoonDay = (k, tz) => F(newMoon(k) + 0.5 + tz / 24);
  function sunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    return L - PI * 2 * F(L / (PI * 2));
  }
  const getSunLongitude = (d, tz) => F(sunLongitude(d - 0.5 - tz / 24) / PI * 6);
  function getLunarMonth11(yy, tz) {
    const off = jdFromDate(31, 12, yy) - 2415021, k = F(off / 29.530588853);
    let nm = getNewMoonDay(k, tz);
    if (getSunLongitude(nm, tz) >= 9) nm = getNewMoonDay(k - 1, tz);
    return nm;
  }
  function getLeapMonthOffset(a11, tz) {
    const k = F((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
    do { last = arc; i++; arc = getSunLongitude(getNewMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy, tz = 7) {
    const dayNumber = jdFromDate(dd, mm, yy), k = F((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, tz);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, tz);
    let a11 = getLunarMonth11(yy, tz), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1, tz); }
    else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1, tz); }
    const lunarDay = dayNumber - monthStart + 1, diff = F((monthStart - a11) / 29);
    let lunarLeap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, tz);
      if (diff >= leapMonthDiff) { lunarMonth = diff + 10; if (diff === leapMonthDiff) lunarLeap = 1; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { d: lunarDay, m: lunarMonth, y: lunarYear, leap: lunarLeap, jd: dayNumber };
  }
  function lunar2solar(d, m, y, leap, tz = 7) {
    let a11, b11;
    if (m < 11) { a11 = getLunarMonth11(y - 1, tz); b11 = getLunarMonth11(y, tz); }
    else { a11 = getLunarMonth11(y, tz); b11 = getLunarMonth11(y + 1, tz); }
    const k = F(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = m - 11; if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, tz);
      let leapMonth = leapOff - 2; if (leapMonth < 0) leapMonth += 12;
      if (leap && m !== leapMonth) return null;
      if (leap || off >= leapOff) off += 1;
    } else if (leap) return null;
    const ms = getNewMoonDay(k + off, tz);
    return jdToDate(ms + d - 1);
  }

  // ---------- Danh mục ----------
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CUNG = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'];
  const NAPAM = ['Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa', 'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ', 'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Dịch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy'];
  const napAm = (s, b) => NAPAM[F(((6 * s - 5 * b) % 60 + 60) % 60 / 2)];
  const hanh = (name) => name.split(' ').pop();
  const CUC = { 'Thủy': 2, 'Mộc': 3, 'Kim': 4, 'Thổ': 5, 'Hỏa': 6 };
  const CUCNAME = { 2: 'Thủy Nhị Cục', 3: 'Mộc Tam Cục', 4: 'Kim Tứ Cục', 5: 'Thổ Ngũ Cục', 6: 'Hỏa Lục Cục' };
  const SINH = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
  const KHAC = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
  const CHI_HANH = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];

  // Miếu/vượng/đắc/bình/hãm của 14 chính tinh, Tý..Hợi
  const DAC = {
    'Tử Vi': 'BĐMBVMMĐMBVB', 'Thiên Cơ': 'ĐĐHMMVĐĐVMMH', 'Thái Dương': 'HĐVVVMMĐHHHH', 'Vũ Khúc': 'VMVĐMHVMVĐMH',
    'Thiên Đồng': 'VHMĐHĐHHMHHĐ', 'Liêm Trinh': 'VĐVHMHVĐVHMH', 'Thiên Phủ': 'MĐMBVĐMĐMBVĐ', 'Thái Âm': 'VĐHHHHHĐVMMM',
    'Tham Lang': 'HMĐHVHHMĐHVH', 'Cự Môn': 'VHVMHHVHĐMHĐ', 'Thiên Tướng': 'VĐMHVĐVĐMHVĐ', 'Thiên Lương': 'VĐVVMHMĐVHMH',
    'Thất Sát': 'MĐMHHVMĐMHHV', 'Phá Quân': 'MVHHĐHMVHHĐH'
  };
  const MAINKEY = { 'Tử Vi': 'tuvi', 'Thiên Cơ': 'thienco', 'Thái Dương': 'thaiduong', 'Vũ Khúc': 'vukhuc', 'Thiên Đồng': 'thiendong', 'Liêm Trinh': 'liemtrinh', 'Thiên Phủ': 'thienphu', 'Thái Âm': 'thaiam', 'Tham Lang': 'thamlang', 'Cự Môn': 'cumon', 'Thiên Tướng': 'thientuong', 'Thiên Lương': 'thienluong', 'Thất Sát': 'thatsat', 'Phá Quân': 'phaquan' };
  const TUHOA = [ // Lộc, Quyền, Khoa, Kỵ
    ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    ['Thiên Lương', 'Tử Vi', 'Thiên Phủ', 'Vũ Khúc'], ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']];
  const HOA = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
  const BAD = new Set(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Hình', 'Thiên Riêu', 'Kiếp Sát', 'Cô Thần', 'Quả Tú', 'Thiên Khốc', 'Thiên Hư', 'Phá Toái', 'Đại Hao', 'Tiểu Hao', 'Tang Môn', 'Bạch Hổ', 'Điếu Khách', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Thiên Thương', 'Thiên Sứ', 'Lưu Hà', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ', 'Phi Liêm', 'Thiên La', 'Địa Võng', 'Âm Sát', 'Hóa Kỵ', 'Thiên Không', 'Thiên Nguyệt']);
  const GROUP = {
    'Lộc Tồn': 16, 'Thiên Mã': 16, 'Văn Xương': 17, 'Văn Khúc': 17, 'Thiên Khôi': 18, 'Thiên Việt': 18, 'Tả Phụ': 19, 'Hữu Bật': 19,
    'Kình Dương': 20, 'Đà La': 20, 'Hỏa Tinh': 21, 'Linh Tinh': 21, 'Địa Không': 22, 'Địa Kiếp': 22, 'Hóa Lộc': 23, 'Hóa Quyền': 23, 'Hóa Khoa': 23, 'Hóa Kỵ': 23,
    'Tam Thai': 24, 'Bát Tọa': 24, 'Thai Phụ': 25, 'Phong Cáo': 25, 'Ân Quang': 26, 'Thiên Quý': 26, 'Long Trì': 27, 'Phượng Các': 27, 'Thiên Khốc': 27, 'Thiên Hư': 27,
    'Cô Thần': 29, 'Quả Tú': 29, 'Hồng Loan': 30, 'Thiên Hỷ': 30, 'Hoa Cái': 31, 'Thiên Riêu': 32, 'Đào Hoa': 33, 'Thiên Hình': 34, 'Âm Sát': 35, 'Kiếp Sát': 36,
    'Thiên Thương': 37, 'Thiên Sứ': 37, 'Phá Toái': 38, 'Phi Liêm': 38, 'Đại Hao': 39, 'Tiểu Hao': 39, 'Thiên Đức': 40, 'Nguyệt Đức': 40, 'Giải Thần': 41,
    'Thiên Nguyệt': 42, 'Thiên Vu': 43, 'Thiên Quan': 44, 'Thiên Phúc': 44, 'Thiên Thọ': 45, 'Thiên Tài': 45, 'Tuần': 46, 'Triệt': 46
  };
  const TRUONGSINH = ['Trường Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
  const BACSI = ['Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'];
  const THAITUE = ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'];
  const MENHCHU = ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'];
  const THANCHU = ['Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ', 'Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'];
  const md = (x) => ((x % 12) + 12) % 12;

  function hourIndex(h) { return F(((h + 1) % 24) / 2); }

  /* input: {gender:'nam'|'nu', ld, lm, ly, leap, hour (chi index), viewYear} */
  function lapLaSo(inp) {
    const { ld, lm, ly } = inp, h = inp.hour, male = inp.gender === 'nam';
    const ys = ((ly + 6) % 10 + 10) % 10, yb = md(ly + 8);
    const yang = ys % 2 === 0, thuan = (yang && male) || (!yang && !male);
    const P = Array.from({ length: 12 }, (_, b) => ({ b, chinh: [], phu: [], hoa: {}, luuHoa: {}, vong: [] }));
    const put = (b, name) => P[md(b)].phu.push(name);
    // Cung & can cung
    const menh = md(2 + (lm - 1) - h), than = md(2 + (lm - 1) + h);
    const canDan = ((ys % 5) * 2 + 2) % 10;
    P.forEach(p => { p.can = (canDan + md(p.b - 2)) % 10; p.cung = CUNG[md(p.b - menh)]; p.cungIdx = md(p.b - menh); });
    P[than].than = true;
    // Cục
    const cucH = hanh(napAm(P[menh].can, menh)), cuc = CUC[cucH];
    // Tử vi
    let k = 0; while ((ld + k) % cuc) k++;
    const q = (ld + k) / cuc;
    let tv = md(2 + q - 1 + (k % 2 ? -k : k));
    const tuviSeq = [['Tử Vi', 0], ['Thiên Cơ', -1], ['Thái Dương', -3], ['Vũ Khúc', -4], ['Thiên Đồng', -5], ['Liêm Trinh', -8]];
    tuviSeq.forEach(([n, o]) => P[md(tv + o)].chinh.push(n));
    const tp = md(4 - tv);
    [['Thiên Phủ', 0], ['Thái Âm', 1], ['Tham Lang', 2], ['Cự Môn', 3], ['Thiên Tướng', 4], ['Thiên Lương', 5], ['Thất Sát', 6], ['Phá Quân', 10]]
      .forEach(([n, o]) => P[md(tp + o)].chinh.push(n));
    // Sao theo can năm
    const LT = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][ys];
    put(LT, 'Lộc Tồn'); put(LT + 1, 'Kình Dương'); put(LT - 1, 'Đà La');
    put(LT + 8, 'Quốc Ấn'); put(LT - 7, 'Đường Phù'); // Lộc Tồn đếm thuận đến cung thứ 9 / nghịch đến cung thứ 8
    BACSI.forEach((n, i) => P[md(LT + (thuan ? i : -i))].bacsi = n);
    put([1, 0, 11, 11, 1, 0, 6, 6, 3, 3][ys], 'Thiên Khôi'); put([7, 8, 9, 9, 7, 8, 2, 2, 5, 5][ys], 'Thiên Việt');
    put([7, 4, 5, 2, 3, 9, 11, 9, 10, 6][ys], 'Thiên Quan'); put([9, 8, 0, 11, 3, 2, 6, 5, 6, 5][ys], 'Thiên Phúc');
    put([9, 10, 7, 8, 5, 6, 4, 3, 11, 2][ys], 'Lưu Hà'); put([5, 6, 0, 5, 6, 8, 2, 6, 9, 10][ys], 'Thiên Trù');
    // Tuần, Triệt
    const tuanStart = md(yb - ys); P[md(tuanStart + 10)].vong.push('Tuần'); P[md(tuanStart + 11)].vong.push('Tuần');
    const tr = [8, 6, 4, 2, 0][ys % 5]; P[tr].vong.push('Triệt'); P[tr + 1].vong.push('Triệt');
    // Sao theo chi năm
    THAITUE.forEach((n, i) => P[md(yb + i)].thaitue = n);
    const grp = yb % 4; // 0: Thân Tý Thìn, 1: Tỵ Dậu Sửu, 2: Dần Ngọ Tuất, 3: Hợi Mão Mùi
    put([2, 11, 8, 5][grp], 'Thiên Mã'); put([4, 1, 10, 7][grp], 'Hoa Cái'); put([9, 6, 3, 0][grp], 'Đào Hoa'); put([5, 2, 11, 8][grp], 'Kiếp Sát');
    put(4 + yb, 'Long Trì'); put(10 - yb, 'Phượng Các'); put(10 - yb, 'Giải Thần');
    put(6 - yb, 'Thiên Khốc'); put(6 + yb, 'Thiên Hư');
    const hl = md(3 - yb); put(hl, 'Hồng Loan'); put(hl + 6, 'Thiên Hỷ');
    const season = F(md(yb + 1) / 3); // Hợi Tý Sửu=0, Dần Mão Thìn=1, ...
    put([2, 5, 8, 11][season], 'Cô Thần'); put([10, 1, 4, 7][season], 'Quả Tú');
    put([5, 1, 9][yb % 3 === 0 ? 0 : yb % 3 === 2 ? 2 : 1], 'Phá Toái');
    put(9 + yb, 'Thiên Đức'); put(5 + yb, 'Nguyệt Đức');
    put(yb + 1, 'Thiên Không');
    put(menh + yb, 'Thiên Tài'); put(than + yb, 'Thiên Thọ');
    put(yb - (lm - 1) + h, 'Đẩu Quân');
    put(4, 'Thiên La'); put(10, 'Địa Võng');
    put(menh + 5, 'Thiên Thương'); put(menh + 7, 'Thiên Sứ');
    // Sao theo tháng
    const ta = md(4 + lm - 1), hb = md(10 - (lm - 1));
    put(ta, 'Tả Phụ'); put(hb, 'Hữu Bật');
    put(9 + lm - 1, 'Thiên Hình'); put(1 + lm - 1, 'Thiên Riêu'); put(1 + lm - 1, 'Thiên Y');
    put(8 + lm - 1, 'Thiên Giải'); put(7 + lm - 1, 'Địa Giải');
    put(2 - 2 * (lm - 1), 'Âm Sát');
    put([10, 5, 4, 2, 7, 3, 11, 7, 2, 6, 10, 2][lm - 1], 'Thiên Nguyệt');
    put([5, 8, 2, 11][(lm - 1) % 4], 'Thiên Vu');
    // Sao theo giờ
    const vx = md(10 - h), vk = md(4 + h);
    put(vx, 'Văn Xương'); put(vk, 'Văn Khúc');
    put(11 - h, 'Địa Không'); put(11 + h, 'Địa Kiếp');
    put(6 + h, 'Thai Phụ'); put(2 + h, 'Phong Cáo');
    const hoaStart = { 2: 1, 0: 2, 1: 3, 3: 9 }[grp], linhStart = grp === 2 ? 3 : 10;
    put(hoaStart + (thuan ? h : -h), 'Hỏa Tinh'); put(linhStart + (thuan ? -h : h), 'Linh Tinh');
    // Sao theo ngày
    put(ta + ld - 1, 'Tam Thai'); put(hb - (ld - 1), 'Bát Tọa');
    put(vx + ld - 2, 'Ân Quang'); put(vk - ld + 2, 'Thiên Quý');
    // Trường sinh
    const tsStart = { 2: 8, 5: 8, 3: 11, 4: 5, 6: 2 }[cuc];
    TRUONGSINH.forEach((n, i) => P[md(tsStart + (thuan ? i : -i))].truongsinh = n);
    // Tứ hóa năm sinh
    const all = (name) => P.find(p => p.chinh.includes(name) || p.phu.includes(name));
    TUHOA[ys].forEach((s, i) => { const p = all(s); if (p) p.hoa[s] = HOA[i]; });
    // Đại hạn
    for (let i = 0; i < 12; i++) { const p = P[md(menh + (thuan ? i : -i))]; p.daihan = cuc + 10 * i; }
    // Độ sáng
    P.forEach(p => { p.dac = {}; p.chinh.forEach(s => p.dac[s] = DAC[s][p.b]); });
    // Lưu niên
    const vy = inp.viewYear || new Date().getFullYear();
    const vs = ((vy + 6) % 10 + 10) % 10, vb = md(vy + 8), age = vy - ly + 1;
    const thKhoi = { 2: 4, 0: 10, 1: 7, 3: 1 }[grp];
    const tieuhan = md(thKhoi + (male ? 1 : -1) * md(vb - yb));
    let daihanCur = null; P.forEach(p => { if (age >= p.daihan && age < p.daihan + 10) daihanCur = p.b; });
    TUHOA[vs].forEach((s, i) => { const p = all(s); if (p) p.luuHoa[s] = HOA[i]; });
    const banMenh = napAm(ys, yb);
    return {
      inp, P, menh, than, ys, yb, yang, male, thuan, cuc, cucName: CUCNAME[cuc], cucH, banMenh, banMenhH: hanh(banMenh),
      menhChu: MENHCHU[menh], thanChu: THANCHU[yb], tuvi: tv,
      luu: { year: vy, can: vs, chi: vb, age, tieuhan, daihan: daihanCur, thaitue: vb }
    };
  }

  function quanHe(a, b) { // quan hệ ngũ hành giữa a (chủ) và b
    if (a === b) return 'dong';
    if (SINH[b] === a) return 'duocsinh';
    if (SINH[a] === b) return 'sinhra';
    if (KHAC[b] === a) return 'bikhac';
    return 'khac';
  }

  root.TuVi = { solar2lunar, lunar2solar, jdFromDate, jdToDate, lapLaSo, hourIndex, CAN, CHI, CUNG, DAC, MAINKEY, GROUP, BAD, HOA, TUHOA, CHI_HANH, quanHe, md, napAm };
})(typeof window !== 'undefined' ? window : globalThis);
