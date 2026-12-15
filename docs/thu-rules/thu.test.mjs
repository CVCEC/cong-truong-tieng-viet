// Thử Security Rules trên trình giả lập Firestore (không đụng tới dự án thật)
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, addDoc, writeBatch, serverTimestamp, query, orderBy, limit, where, getCountFromServer } from 'firebase/firestore';

let env;
const RULES = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'truong-tieng-viet-cvcec', firestore: { rules: RULES, host: '127.0.0.1', port: 8080 } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const ma20 = (c) => (c.repeat(20)).slice(0, 20);
const nguoi = (uid, email) => env.authenticatedContext(uid, { email }).firestore();
// Bản 4 (03-12-2026): tài khoản không còn họ tên, email; hồ sơ không còn tên gọi (chuyển sang rieng/caNhan)
const taiKhoan = (o = {}) => ({ ngayTao: serverTimestamp(), nuoc: 'CA', vaiTro: 'phu-huynh', nhomTuoi: '18+', dongYLuc: serverTimestamp(), phienBanDieuKhoan: '2026-11', ...o });
const hoSo = (o = {}) => ({ bietDanh: 'Mèo Con', conVat: 'meo', nhomTuoi: '6-9', doiTuong: 'con-em-kieu-bao', nuoc: 'CA', choXepHang: false, maCongKhai: ma20('A'), dongYGiamHoLuc: serverTimestamp(), ngayTao: serverTimestamp(), capNhat: serverTimestamp(), ...o });

// Hồ sơ người lớn có bật bảng xếp hạng (hồ sơ dưới 13 tuổi không được lên bảng, bình duyệt 01-12-2026)
const LON = { nhomTuoi: '18-34', dongYGiamHoLuc: null, choXepHang: true };

async function taoTaiKhoanVaHoSo(db, uid, tk = {}, hs = {}) {
  await assertSucceeds(setDoc(doc(db, 'users', uid), taiKhoan(tk)));
  await assertSucceeds(setDoc(doc(db, 'users', uid, 'hoSo', 'chinh'), hoSo(hs)));
}

// Giống cách cổng sẽ ghi một lượt chơi (đọc trạng thái hiện tại rồi ghi một lượt)
async function ghiLuot(db, uid, { ct = 'baihoc', bai = 'bai-12', hd = 'g1', sao = 3, soTroChoi = 2, giay = 120, ngay = '2026-11-16', thang = '2026-11', tuan = '2026-W47', sua = {} } = {}) {
  const goc = `users/${uid}/hoSo/chinh`;
  const maBai = `${ct}__${bai}`;
  const hs = (await getDoc(doc(db, goc))).data();
  const baiCu = (await getDoc(doc(db, `${goc}/bai/${maBai}`))).data();
  const thCu = (await getDoc(doc(db, `${goc}/tongHop/tatCa`))).data() || { soBaiXong: 0, tongSao: 0, tongGiay: 0, soHoatDong: 0, chuoiNgay: 0, theoChuongTrinh: {} };
  const thgCu = (await getDoc(doc(db, `${goc}/thang/${thang}`))).data() || { soBaiXong: 0, tongSao: 0, tongGiay: 0, soHoatDong: 0, ngay: {} };
  const saoTroChoi = { ...(baiCu ? baiCu.saoTroChoi : {}) };
  const truoc = saoTroChoi[hd] || 0;
  saoTroChoi[hd] = Math.max(truoc, sao);
  const tang = saoTroChoi[hd] - truoc;
  const daXong = !!(baiCu && baiCu.xong);
  const xongMoi = !daXong && Object.keys(saoTroChoi).length >= soTroChoi;
  const b = writeBatch(db);
  b.set(doc(collection(db, `${goc}/lichSu`)), { thoiDiem: serverTimestamp(), chuongTrinh: ct, bai, hoatDong: hd, ketQua: 'hoan-thanh', diem: 8, diemToiDa: 10, sao, thoiGianGiay: giay, ...(sua.lichSu || {}) });
  b.set(doc(db, `${goc}/bai/${maBai}`), { chuongTrinh: ct, bai, saoTroChoi, tongSao: (baiCu ? baiCu.tongSao : 0) + tang, soTroChoi, xong: daXong || xongMoi, xongLuc: daXong ? baiCu.xongLuc : (xongMoi ? serverTimestamp() : null), lanCuoi: serverTimestamp(), hoatDongCuoi: hd, ...(sua.bai || {}) });
  const th = { soBaiXong: thCu.soBaiXong + (xongMoi ? 1 : 0), tongSao: thCu.tongSao + tang, tongGiay: thCu.tongGiay + giay, soHoatDong: thCu.soHoatDong + 1, chuoiNgay: Math.max(1, thCu.chuoiNgay), ngayHocCuoi: ngay, theoChuongTrinh: thCu.theoChuongTrinh || {}, baiCuoi: maBai, capNhat: serverTimestamp(), ...(sua.tongHop || {}) };
  if (!sua.boTongHop) b.set(doc(db, `${goc}/tongHop/tatCa`), th);
  const ngayTh = { ...(thgCu.ngay || {}) };
  if (!sua.boThang) b.set(doc(db, `${goc}/thang/${thang}`), { soBaiXong: thgCu.soBaiXong + (xongMoi ? 1 : 0), tongSao: thgCu.tongSao + tang, tongGiay: thgCu.tongGiay + giay, soHoatDong: thgCu.soHoatDong + 1, ngay: ngayTh, capNhat: serverTimestamp(), ...(sua.thang || {}) });
  if (hs.choXepHang && !sua.boBxh) {
    const dong = (so, sao2) => ({ bietDanh: hs.bietDanh, conVat: hs.conVat, nuoc: hs.nuoc, soBaiXong: so, tongSao: sao2, capNhat: serverTimestamp() });
    const tuanCu = (await getDoc(doc(db, `bangXepHang/tuan-${tuan}/hoSo/${hs.maCongKhai}`))).data() || { soBaiXong: 0, tongSao: 0 };
    b.set(doc(db, `bangXepHang/tat-ca/hoSo/${hs.maCongKhai}`), { ...dong(th.soBaiXong, th.tongSao), ...(sua.bxh || {}) });
    b.set(doc(db, `bangXepHang/thang-${thang}/hoSo/${hs.maCongKhai}`), dong(thgCu.soBaiXong + (xongMoi ? 1 : 0), thgCu.tongSao + tang));
    b.set(doc(db, `bangXepHang/tuan-${tuan}/hoSo/${hs.maCongKhai}`), dong(tuanCu.soBaiXong + (xongMoi ? 1 : 0), tuanCu.tongSao + tang));
  }
  return b.commit();
}

// ---------------- Tài khoản ----------------
test('chưa đăng nhập không đọc/ghi được tài khoản', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  const khach = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(khach, 'users', 'a')));
  await assertFails(setDoc(doc(khach, 'users', 'x'), taiKhoan()));
});
test('tạo tài khoản hợp lệ; thiếu đồng ý hoặc dưới 13 tuổi thì bị chặn', async () => {
  const a = nguoi('a', 'a@x.org');
  await assertFails(setDoc(doc(a, 'users', 'a'), taiKhoan({ nhomTuoi: 'duoi-13' })));
  const { dongYLuc, ...thieu } = taiKhoan();
  await assertFails(setDoc(doc(a, 'users', 'a'), thieu));
  // Bản 4: không thu họ tên, email trong Firestore
  await assertFails(setDoc(doc(a, 'users', 'a'), taiKhoan({ email: 'a@x.org' })));
  await assertFails(setDoc(doc(a, 'users', 'a'), taiKhoan({ hoTen: 'Phụ Huynh A' })));
  await assertSucceeds(setDoc(doc(a, 'users', 'a'), taiKhoan()));
});
test('tài khoản cũ (còn họ tên, email) được ghi đè khi đồng ý lại; không giữ lại họ tên, email', async () => {
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'users', 'a'), { hoTen: 'Cũ', email: 'a@x.org', ngayTao: new Date() }); });
  const a = nguoi('a', 'a@x.org');
  const cu = (await getDoc(doc(a, 'users', 'a'))).data();
  await assertFails(setDoc(doc(a, 'users', 'a'), { ...taiKhoan(), hoTen: 'Cũ', email: 'a@x.org', ngayTao: cu.ngayTao }));
  await assertSucceeds(setDoc(doc(a, 'users', 'a'), { ...taiKhoan(), ngayTao: cu.ngayTao }));
  const moi = (await getDoc(doc(a, 'users', 'a'))).data();
  if ('hoTen' in moi || 'email' in moi) throw new Error('còn họ tên/email');
});
// 04-12-2026: đúng những gì trang /dang-nhap/ gửi lên (bước 2 tài khoản, bước 3 hồ sơ + tên gọi + nghiên cứu + bảng xếp hạng).
// Lỗi "không đăng ký được" ngày 04-12-2026: trang đã bỏ họ tên/email nhưng máy chủ còn rules bản 3 (bắt buộc hoTen, email).
test('đăng ký như trang /dang-nhap/: tài khoản, hồ sơ tự đặt biệt danh, tên gọi, nghiên cứu, bảng xếp hạng', async () => {
  const a = nguoi('dk', 'dk@x.org');
  const tk = { nuoc: 'VN', vaiTro: 'nguoi-hoc', nhomTuoi: '18+', ngayTao: serverTimestamp(), dongYLuc: serverTimestamp(), phienBanDieuKhoan: '2026-12-03' };
  await assertFails(setDoc(doc(a, 'users', 'dk'), { ...tk, hoTen: 'A', email: 'dk@x.org' }));   // kiểu bản 3: bị chặn
  await assertSucceeds(setDoc(doc(a, 'users', 'dk'), tk));
  const hs = { bietDanh: 'Bạn Trâu 482', conVat: 'trau', nhomTuoi: '18-34', doiTuong: 'nguoi-nuoc-ngoai', nuoc: 'VN', choXepHang: true,
    capNhat: serverTimestamp(), ngayTao: serverTimestamp(), maCongKhai: ma20('D'), dongYGiamHoLuc: null };
  await assertSucceeds(setDoc(doc(a, 'users', 'dk', 'hoSo', 'chinh'), hs));
  const b = writeBatch(a);
  for (const ky of ['tat-ca', 'thang-2026-12', 'tuan-2026-W49']) b.set(doc(a, `bangXepHang/${ky}/hoSo/${ma20('D')}`), { bietDanh: hs.bietDanh, conVat: 'trau', nuoc: 'VN', soBaiXong: 0, tongSao: 0, capNhat: serverTimestamp() });
  await assertSucceeds(b.commit());
  await assertSucceeds(setDoc(doc(a, 'users', 'dk', 'hoSo', 'chinh', 'dongY', 'nghienCuu'), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12-03' }));
  await assertSucceeds(setDoc(doc(a, 'users', 'dk', 'rieng', 'caNhan'), { tenGoi: 'Lan' }));
  // Canada 13–17 đã trả lời "không dưới 14": tự đăng ký được
  const c = nguoi('ca', 'ca@x.org');
  await assertSucceeds(setDoc(doc(c, 'users', 'ca'), { ...tk, nuoc: 'CA', nhomTuoi: '13-17' }));
  await assertSucceeds(setDoc(doc(c, 'users', 'ca', 'hoSo', 'chinh'), { ...hs, nuoc: 'CA', nhomTuoi: '13-17', duoiNguong: false, choXepHang: false, maCongKhai: ma20('E') }));
});
test('A không đọc được tài khoản, hồ sơ, tổng hợp, lịch sử của B', async () => {
  const b = nguoi('b', 'b@x.org');
  await taoTaiKhoanVaHoSo(b, 'b', {}, { maCongKhai: ma20('B') });
  await assertSucceeds(ghiLuot(b, 'b'));
  const a = nguoi('a', 'a@x.org');
  await assertFails(getDoc(doc(a, 'users', 'b')));
  await assertFails(getDoc(doc(a, 'users/b/hoSo/chinh')));
  await assertFails(getDoc(doc(a, 'users/b/hoSo/chinh/tongHop/tatCa')));
  await assertFails(getDocs(collection(a, 'users/b/hoSo/chinh/lichSu')));
  await assertFails(setDoc(doc(a, 'users/b/hoSo/chinh'), hoSo()));
});

// ---------------- Hồ sơ ----------------
test('mỗi tài khoản đúng 1 hồ sơ "chinh"', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/thu-hai'), hoSo()));
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo()));
});
test('hồ sơ dưới 13 tuổi: bắt buộc cha mẹ đồng ý và chủ tài khoản 18+', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYGiamHoLuc: null })));
  const t = nguoi('t', 't@x.org');
  await setDoc(doc(t, 'users', 't'), taiKhoan({ nhomTuoi: '13-17', vaiTro: 'nguoi-hoc' }));
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo()));
  await assertSucceeds(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ nhomTuoi: '13-17', dongYGiamHoLuc: null, duoiNguong: false })));
});
// Bản 5 (04-12-2026): cha mẹ cho dùng micro ở Luyện nói – trường dongYMicro không bắt buộc, chỉ nhận bool
test('bản 5: dongYMicro (bool, không bắt buộc) – bật, tắt, bỏ trường; sai kiểu bị chặn; ràng buộc cũ giữ nguyên', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYMicro: 'co' })));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYMicro: 1 })));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYMicro: true, dongYGiamHoLuc: null })));   // vẫn bắt buộc cha mẹ đồng ý
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYMicro: true, viTri: 'x' })));             // vẫn chặn trường lạ
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ dongYMicro: true })));
  const cu = (await getDoc(doc(a, 'users/a/hoSo/chinh'))).data();
  const sua = (o) => ({ ...cu, capNhat: serverTimestamp(), ...o });
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), sua({ dongYMicro: false })));
  const { dongYMicro, ...khongCo } = cu;
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), { ...khongCo, capNhat: serverTimestamp() }));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), sua({ dongYMicro: null })));
  // tài khoản 13–17 vẫn không tạo được hồ sơ cần cha mẹ đồng ý, dù có dongYMicro
  const t = nguoi('t', 't@x.org');
  await setDoc(doc(t, 'users', 't'), taiKhoan({ nhomTuoi: '13-17', vaiTro: 'nguoi-hoc' }));
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ dongYMicro: true })));
  // người lớn: hồ sơ có dongYMicro vẫn hợp lệ (cổng không ghi, nhưng kiểu bool được nhận)
  const l = nguoi('l', 'l@x.org');
  await setDoc(doc(l, 'users', 'l'), taiKhoan());
  await assertSucceeds(setDoc(doc(l, 'users/l/hoSo/chinh'), hoSo({ ...LON, choXepHang: false, maCongKhai: ma20('L'), dongYMicro: false })));
});
test('biệt danh: tối đa 20 ký tự, không email, không số điện thoại', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ bietDanh: 'be@gmail.com' })));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ bietDanh: 'Na 647 897 2358' })));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ bietDanh: 'Một biệt danh dài quá hai mươi' })));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ conVat: 'rong' })));
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ bietDanh: 'Na lớp 3' })));
});
test('không đổi được mã công khai của hồ sơ', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a');
  await assertFails(updateDoc(doc(a, 'users/a/hoSo/chinh'), { maCongKhai: ma20('Z'), capNhat: serverTimestamp() }));
  await assertSucceeds(updateDoc(doc(a, 'users/a/hoSo/chinh'), { bietDanh: 'Mèo Vàng', capNhat: serverTimestamp() }));
});

// ---------------- Ghi tiến độ ----------------
test('ghi lượt chơi hợp lệ; xong bài một lần; chơi lại giữ sao cao nhất', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  await assertSucceeds(ghiLuot(a, 'a', { hd: 'g1', sao: 2 }));
  await assertSucceeds(ghiLuot(a, 'a', { hd: 'g2', sao: 3 }));          // đủ 2 trò → xong bài
  await assertSucceeds(ghiLuot(a, 'a', { hd: 'g1', sao: 1 }));          // chơi lại kém hơn: giữ 2 sao
  await assertSucceeds(ghiLuot(a, 'a', { hd: 'g1', sao: 3 }));          // chơi lại tốt hơn: lên 3 sao
  const th = (await getDoc(doc(a, 'users/a/hoSo/chinh/tongHop/tatCa'))).data();
  const bxh = (await getDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`))).data();
  const tuan = (await getDoc(doc(a, `bangXepHang/tuan-2026-W47/hoSo/${ma20('A')}`))).data();
  if (th.soBaiXong !== 1 || th.tongSao !== 6 || th.soHoatDong !== 4) throw new Error('tổng hợp sai ' + JSON.stringify(th));
  if (bxh.soBaiXong !== 1 || bxh.tongSao !== 6 || tuan.tongSao !== 6) throw new Error('bảng xếp hạng sai');
});
test('gian lận: sao > 3, tự cộng sao/bài, sửa riêng kết quả bài, tháng hoặc bảng xếp hạng → bị chặn', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  await assertFails(ghiLuot(a, 'a', { sao: 5 }));
  await assertFails(ghiLuot(a, 'a', { sua: { tongHop: { tongSao: 9 } } }));
  await assertFails(ghiLuot(a, 'a', { sua: { tongHop: { soBaiXong: 1 } } }));
  await assertFails(ghiLuot(a, 'a', { giay: 99999 }));
  await assertFails(ghiLuot(a, 'a', { sua: { boTongHop: true } }));
  await assertFails(ghiLuot(a, 'a', { sua: { thang: { tongSao: 50 } } }));
  await assertFails(ghiLuot(a, 'a', { sua: { bxh: { tongSao: 500 } } }));
  await assertFails(ghiLuot(a, 'a', { sua: { bai: { xong: true, xongLuc: serverTimestamp() } } }));   // chưa chơi đủ trò mà báo xong
  await assertFails(ghiLuot(a, 'a', { sua: { lichSu: { diem: 50 } } }));
  await assertSucceeds(ghiLuot(a, 'a', { hd: 'g1', sao: 3 }));
  // hạ sao đã có xuống
  await assertFails(ghiLuot(a, 'a', { hd: 'g1', sao: 3, sua: { bai: { saoTroChoi: { g1: 1 }, tongSao: 1 }, tongHop: { tongSao: 1 } } }));
  // sửa dòng bảng xếp hạng riêng lẻ
  await assertFails(setDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 100, tongSao: 300, capNhat: serverTimestamp() }));
  // lịch sử không sửa được
  const ls = await getDocs(collection(a, 'users/a/hoSo/chinh/lichSu'));
  await assertFails(updateDoc(ls.docs[0].ref, { sao: 3 }));
});
test('hồ sơ không cho xếp hạng thì không ghi được lên bảng; người khác không ghi thay được', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, { choXepHang: false });
  await assertSucceeds(ghiLuot(a, 'a'));
  await assertFails(setDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 3, capNhat: serverTimestamp() }));
  const b = nguoi('b', 'b@x.org');
  await taoTaiKhoanVaHoSo(b, 'b', {}, { maCongKhai: ma20('B') });
  await assertFails(setDoc(doc(b, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 0, capNhat: serverTimestamp() }));
});
test('bật xếp hạng sau khi đã học: dòng mới phải khớp số liệu thật; tắt thì xoá được', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, { ...LON, choXepHang: false });
  await assertSucceeds(ghiLuot(a, 'a', { sao: 2 }));
  const b = writeBatch(a);
  b.update(doc(a, 'users/a/hoSo/chinh'), { choXepHang: true, capNhat: serverTimestamp() });
  b.set(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 2, capNhat: serverTimestamp() });
  b.set(doc(a, `bangXepHang/thang-2026-11/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 2, capNhat: serverTimestamp() });
  b.set(doc(a, `bangXepHang/tuan-2026-W47/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 0, capNhat: serverTimestamp() });
  await assertSucceeds(b.commit());
  const sai = writeBatch(a);
  sai.set(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 30, capNhat: serverTimestamp() });
  await assertFails(sai.commit());
  await assertSucceeds(deleteDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`)));
});
test('hồ sơ dưới 13 tuổi không bật được bảng xếp hạng, không ghi được lên bảng; dòng có nhóm tuổi bị chặn', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo({ choXepHang: true })));
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo()));
  await assertSucceeds(ghiLuot(a, 'a', { sao: 2 }));
  await assertFails(setDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 2, capNhat: serverTimestamp() }));
  const l = nguoi('l', 'l@x.org');
  await taoTaiKhoanVaHoSo(l, 'l', {}, { ...LON, maCongKhai: ma20('L') });
  await assertSucceeds(ghiLuot(l, 'l', { sao: 2 }));
  await assertFails(setDoc(doc(l, `bangXepHang/tat-ca/hoSo/${ma20('L')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', nhomTuoi: '18-34', soBaiXong: 0, tongSao: 2, capNhat: serverTimestamp() }));
});
test('tên gọi: không nằm trong hồ sơ; chỉ chủ tài khoản đọc/ghi rieng/caNhan', async () => {
  const a = nguoi('a', 'a@x.org');
  await setDoc(doc(a, 'users', 'a'), taiKhoan());
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh'), { ...hoSo(LON), tenGoi: 'Bé Na' }));
  await assertSucceeds(setDoc(doc(a, 'users/a/hoSo/chinh'), hoSo(LON)));
  await assertSucceeds(setDoc(doc(a, 'users/a/rieng/caNhan'), { tenGoi: 'Bé Na' }));
  await assertSucceeds(getDoc(doc(a, 'users/a/rieng/caNhan')));
  await assertFails(setDoc(doc(a, 'users/a/rieng/caNhan'), { tenGoi: 'Bé Na', email: 'a@x.org' }));
  await assertFails(setDoc(doc(a, 'users/a/rieng/khac'), { tenGoi: 'Bé Na' }));
  await assertFails(setDoc(doc(a, 'users/a/rieng/caNhan'), { tenGoi: 'Một tên gọi rất dài vượt quá bốn mươi ký tự cho phép' }));
  const b = nguoi('b', 'b@x.org');
  await assertFails(getDoc(doc(b, 'users/a/rieng/caNhan')));
  await assertFails(setDoc(doc(b, 'users/a/rieng/caNhan'), { tenGoi: 'Đổi' }));
  await assertSucceeds(deleteDoc(doc(a, 'users/a/rieng/caNhan')));
});
test('ai cũng đọc được bảng xếp hạng (top 50), không có tên thật hay email', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  await assertSucceeds(ghiLuot(a, 'a'));
  const khach = env.unauthenticatedContext().firestore();
  const kq = await assertSucceeds(getDocs(query(collection(khach, 'bangXepHang/tat-ca/hoSo'), orderBy('soBaiXong', 'desc'), limit(50))));
  const d = kq.docs[0].data();
  if ('tenGoi' in d || 'email' in d || 'hoTen' in d) throw new Error('lộ thông tin');
});

// ---------------- Xoá tài khoản, quản trị viên ----------------
test('chủ tài khoản xoá được toàn bộ dữ liệu của mình', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  await assertSucceeds(ghiLuot(a, 'a'));
  await assertSucceeds(ghiBangCong(a, 'a', { chuongTrinh: 'nguphap', bai: 'bai-2', hoatDong: 'tro-1', soTroChoi: 3, diem: 1, diemToiDa: 2, sao: 2, thoiGianGiay: 30, cau: [{ ma: 'c1', dung: true }, { ma: 'c2', dung: false, loi: 'nghia' }] }));
  const b = writeBatch(a);
  for (const ky of ['tat-ca', 'thang-2026-11', 'tuan-2026-W47']) b.delete(doc(a, `bangXepHang/${ky}/hoSo/${ma20('A')}`));
  for (const ten of ['lichSu', 'chiTiet', 'bai', 'thang', 'tongHop']) for (const d of (await getDocs(collection(a, `users/a/hoSo/chinh/${ten}`))).docs) b.delete(d.ref);
  b.delete(doc(a, 'users/a/hoSo/chinh'));
  b.delete(doc(a, 'users/a'));
  await assertSucceeds(b.commit());
  await env.withSecurityRulesDisabled(async (c) => {
    const con = await getDocs(collection(c.firestore(), 'users/a/hoSo/chinh/lichSu'));
    const bxh = await getDocs(collection(c.firestore(), 'bangXepHang/tat-ca/hoSo'));
    if (!con.empty || !bxh.empty || (await getDoc(doc(c.firestore(), 'users/a'))).exists()) throw new Error('còn sót dữ liệu');
  });
});
test('quản trị viên chỉ xem, không sửa; không ai tự thêm mình làm quản trị viên', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a');
  await assertSucceeds(setDoc(doc(a, 'users/a/rieng/caNhan'), { tenGoi: 'Bé Na' }));
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'admins', 'qt'), { ten: 'Quản trị' }); });
  const qt = nguoi('qt', 'qt@x.org');
  await assertSucceeds(getDoc(doc(qt, 'users/a/hoSo/chinh')));
  // Bản 4: quản trị viên KHÔNG đọc được họ tên, email, tên gọi
  const tk = (await assertSucceeds(getDoc(doc(qt, 'users/a')))).data();
  const hs = (await assertSucceeds(getDoc(doc(qt, 'users/a/hoSo/chinh')))).data();
  for (const k of ['hoTen', 'email', 'tenGoi']) if (k in tk || k in hs) throw new Error('quản trị viên thấy ' + k);
  await assertFails(getDoc(doc(qt, 'users/a/rieng/caNhan')));
  await assertFails(getDocs(collection(qt, 'users/a/rieng')));
  const ds = await assertSucceeds(getDocs(collection(qt, 'users')));
  for (const d of ds.docs) for (const k of ['hoTen', 'email']) if (k in d.data()) throw new Error('danh sách users lộ ' + k);
  await assertFails(updateDoc(doc(qt, 'users/a/hoSo/chinh'), { bietDanh: 'Đổi', capNhat: serverTimestamp() }));
  await assertFails(setDoc(doc(a, 'admins', 'a'), { ten: 'Tự phong' }));
});

// ---------------- Cổng ghi kết quả bằng js/luot-choi.js (đúng mã trang dùng) ----------------
import { lamSachKetQua, tinhLuot, ganThoiGian } from '../../js/luot-choi.js';
async function ghiBangCong(db, uid, tin, ky = { thang: '2026-11', tuan: '2026-W47' }, homNay = '2026-11-17', suaChiTiet = {}) {
  const goc = `users/${uid}/hoSo/chinh`;
  const kq = lamSachKetQua(tin);
  if (!kq) throw new Error('kết quả không hợp lệ');
  const maBai = `${kq.chuongTrinh}__${kq.bai}`;
  const lay = async (p) => { const s = await getDoc(doc(db, p)); return s.exists() ? s.data() : null; };
  const hoSo = await lay(goc);
  const tuanBxh = hoSo.choXepHang ? await lay(`bangXepHang/tuan-${ky.tuan}/hoSo/${hoSo.maCongKhai}`) : null;
  const l = ganThoiGian(tinhLuot(kq, { hoSo, bai: await lay(`${goc}/bai/${maBai}`), tongHop: await lay(`${goc}/tongHop/tatCa`), thang: await lay(`${goc}/thang/${ky.thang}`), tuanBxh }, ky, homNay), serverTimestamp());
  const b = writeBatch(db);
  const refLuot = doc(collection(db, `${goc}/lichSu`));
  b.set(refLuot, l.lichSu);
  if (l.chiTiet) b.set(doc(db, `${goc}/chiTiet/${refLuot.id}`), { ...l.chiTiet, ...suaChiTiet });   // rules bản 6 (07-12-2026)
  b.set(doc(db, `${goc}/bai/${l.maBai}`), l.bai);
  b.set(doc(db, `${goc}/tongHop/tatCa`), l.tongHop);
  b.set(doc(db, `${goc}/thang/${ky.thang}`), l.thang);
  if (l.bxh) for (const k of Object.keys(l.bxh)) b.set(doc(db, `bangXepHang/${k}/hoSo/${hoSo.maCongKhai}`), l.bxh[k]);
  return b.commit();
}
test('cổng ghi kết quả từ TTV.ghiKetQua: xong bài, giữ sao cao nhất, tuần học, bảng xếp hạng', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  const tin = (o) => ({ loai: 'ttv-ket-qua', chuongTrinh: 'vuihoc', bai: 'cv-b0-01', hoatDong: 'tn1', soTroChoi: 2, diem: 8, diemToiDa: 10, sao: 2, thoiGianGiay: 90, ketQua: 'hoan-thanh', ...o });
  await assertSucceeds(ghiBangCong(a, 'a', tin({}), undefined, '2026-11-16'));
  await assertSucceeds(ghiBangCong(a, 'a', tin({ hoatDong: 'tn2', sao: 3 }), undefined, '2026-11-17'));   // đủ 2 trò → xong; ngày thứ hai trong tuần → tuần học 2
  await assertSucceeds(ghiBangCong(a, 'a', tin({ sao: 1 }), undefined, '2026-11-17'));                    // chơi lại kém hơn: giữ 2 sao
  await assertSucceeds(ghiBangCong(a, 'a', tin({ chuongTrinh: 'baihoc', bai: 'bai-3', hoatDong: 'g1', soTroChoi: 11, sao: 3 }), undefined, '2026-11-17'));
  const th = (await getDoc(doc(a, 'users/a/hoSo/chinh/tongHop/tatCa'))).data();
  if (th.soBaiXong !== 1 || th.tongSao !== 8 || th.soHoatDong !== 4 || th.chuoiNgay !== 2) throw new Error('tổng hợp sai ' + JSON.stringify(th));
  if (th.theoChuongTrinh.vuihoc.soBaiXong !== 1 || th.theoChuongTrinh.baihoc.tongSao !== 3) throw new Error('theo góc sai ' + JSON.stringify(th.theoChuongTrinh));
  const bxh = (await getDoc(doc(a, `bangXepHang/tat-ca/hoSo/${ma20('A')}`))).data();
  if (bxh.tongSao !== 8 || bxh.soBaiXong !== 1) throw new Error('bảng xếp hạng sai');
  // Tin nhắn sai dạng bị loại trước khi ghi
  if (lamSachKetQua(tin({ chuongTrinh: 'Vui Học' })) !== null) throw new Error('phải loại mã góc sai');
  // Sang tuần mới (thứ Hai 23-11): tuần học đếm lại từ 1, không phạt ngày nghỉ
  await assertSucceeds(ghiBangCong(a, 'a', tin({ hoatDong: 'tn3' }), undefined, '2026-11-23'));
  const th2 = (await getDoc(doc(a, 'users/a/hoSo/chinh/tongHop/tatCa'))).data();
  if (th2.chuoiNgay !== 1) throw new Error('tuần học sai ' + th2.chuoiNgay);
});
test('cổng ghi kết quả khi hồ sơ tắt xếp hạng (không đụng bảng xếp hạng)', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, { choXepHang: false });
  await assertSucceeds(ghiBangCong(a, 'a', { chuongTrinh: 'nguphap', bai: 'bai-12', hoatDong: 'tro-1', soTroChoi: 3, diem: 3, diemToiDa: 3, sao: 3, thoiGianGiay: 60 }));
  await assertSucceeds(ghiBangCong(a, 'a', { chuongTrinh: 'nguphap', bai: 'bai-12', hoatDong: 'tro-2', soTroChoi: 3, diem: 1, diemToiDa: 3, sao: 1, thoiGianGiay: 9999 }));
  const th = (await getDoc(doc(a, 'users/a/hoSo/chinh/tongHop/tatCa'))).data();
  if (th.tongGiay !== 60 + 7200 || th.tongSao !== 4) throw new Error('tổng hợp sai ' + JSON.stringify(th));
});
test('đồng ý nghiên cứu: chủ hồ sơ bật/tắt, người khác không đọc/ghi được, sai dạng bị chặn', async () => {
  const a = nguoi('a', 'a@x.org');
  const p = 'users/a/hoSo/chinh/dongY/nghienCuu';
  await assertFails(setDoc(doc(a, p), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12' }));   // chưa có hồ sơ
  await taoTaiKhoanVaHoSo(a, 'a');
  await assertSucceeds(setDoc(doc(a, p), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12' }));
  await assertSucceeds(setDoc(doc(a, p), { dongY: false, luc: serverTimestamp(), phienBan: '2026-12' }));
  await assertFails(setDoc(doc(a, p), { dongY: 'co', luc: serverTimestamp(), phienBan: '2026-12' }));
  await assertFails(setDoc(doc(a, p), { dongY: true, luc: new Date(2020, 0, 1), phienBan: '2026-12' }));
  await assertFails(setDoc(doc(a, p), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12', them: 1 }));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh/dongY/khac'), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12' }));
  const b = nguoi('b', 'b@x.org');
  await assertFails(getDoc(doc(b, p)));
  await assertFails(setDoc(doc(b, p), { dongY: true, luc: serverTimestamp(), phienBan: '2026-12' }));
  await assertSucceeds(deleteDoc(doc(a, p)));
});

// ---------------- Bản 4: đồng ý của cha mẹ theo nơi ở (khớp js/dong-y.js) ----------------
import { canChaMeDongY, nguongDongY } from '../../js/dong-y.js';
const TEEN = { nhomTuoi: '13-17', dongYGiamHoLuc: null, choXepHang: false };
test('Canada 13–17: bắt buộc trả lời "dưới 14?"; dưới 14 cần cha mẹ (tài khoản 18+), không xếp hạng', async () => {
  const t = nguoi('t', 't@x.org');
  await setDoc(doc(t, 'users', 't'), taiKhoan({ nhomTuoi: '13-17', vaiTro: 'nguoi-hoc' }));
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA' })));                       // chưa trả lời
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: 'co' })));
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: true })));     // dưới 14 mà không có cha mẹ
  await assertFails(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: true, dongYGiamHoLuc: serverTimestamp() })));  // tài khoản 13–17
  await assertSucceeds(setDoc(doc(t, 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: false, choXepHang: true })));
  const p = nguoi('p', 'p@x.org');
  await setDoc(doc(p, 'users', 'p'), taiKhoan());
  await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: true, maCongKhai: ma20('P') })));            // thiếu cha mẹ đồng ý
  await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: true, dongYGiamHoLuc: serverTimestamp(), choXepHang: true, maCongKhai: ma20('P') })));
  await assertSucceeds(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', duoiNguong: true, dongYGiamHoLuc: serverTimestamp(), maCongKhai: ma20('P') })));
  await assertSucceeds(ghiLuot(p, 'p', { sao: 2 }));
  await assertFails(setDoc(doc(p, `bangXepHang/tat-ca/hoSo/${ma20('P')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 2, capNhat: serverTimestamp() }));
});
test('EU/Anh 13–17: hỏi "dưới 16?"; nơi khác (Mỹ, Việt Nam): không hỏi, không được có ô duoiNguong', async () => {
  const p = nguoi('p', 'p@x.org');
  await setDoc(doc(p, 'users', 'p'), taiKhoan());
  for (const nuoc of ['FR', 'GB', 'NO', 'DE']) {
    await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc })));
    await assertSucceeds(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc, duoiNguong: true, dongYGiamHoLuc: serverTimestamp() })));
    await assertSucceeds(deleteDoc(doc(p, 'users/p/hoSo/chinh')));
  }
  for (const nuoc of ['US', 'VN', 'AU']) {
    await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc, duoiNguong: false })));
    await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc, dongYGiamHoLuc: serverTimestamp() })));  // không cần thì không ghi
    await assertSucceeds(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...TEEN, nuoc })));
    await assertSucceeds(deleteDoc(doc(p, 'users/p/hoSo/chinh')));
  }
  // Người lớn ở Canada: không hỏi
  await assertFails(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...LON, nuoc: 'CA', duoiNguong: false })));
  await assertSucceeds(setDoc(doc(p, 'users/p/hoSo/chinh'), hoSo({ ...LON, nuoc: 'CA' })));
});
test('hồ sơ cũ (13–17 ở Canada, chưa trả lời) không ghi được lên bảng xếp hạng', async () => {
  const t = nguoi('t', 't@x.org');
  await setDoc(doc(t, 'users', 't'), taiKhoan({ nhomTuoi: '13-17', vaiTro: 'nguoi-hoc' }));
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'users/t/hoSo/chinh'), hoSo({ ...TEEN, nuoc: 'CA', choXepHang: true, ngayTao: new Date(), capNhat: new Date() })); });
  await assertFails(setDoc(doc(t, `bangXepHang/tat-ca/hoSo/${ma20('A')}`), { bietDanh: 'Mèo Con', conVat: 'meo', nuoc: 'CA', soBaiXong: 0, tongSao: 0, capNhat: serverTimestamp() }));
});
test('js/dong-y.js khớp với rules', () => {
  if (nguongDongY('CA') !== 14 || nguongDongY('FR') !== 16 || nguongDongY('GB') !== 16 || nguongDongY('US') !== 13) throw new Error('ngưỡng sai');
  if (!canChaMeDongY({ nhomTuoi: '13-17', nuoc: 'CA' }) || canChaMeDongY({ nhomTuoi: '13-17', nuoc: 'CA', duoiNguong: false })) throw new Error('canChaMeDongY sai');
  const rules = RULES.replace(/\s+/g, ' ');
  const m = /function nuoc16\(n\) \{ return n in \[([^\]]+)\]/.exec(rules);
  const dsRules = m[1].match(/[A-Z]{2}/g).sort().join(',');
  return import('../../js/dong-y.js').then(({ NUOC_16 }) => { if ([...NUOC_16].sort().join(',') !== dsRules) throw new Error('danh sách nước 16 khác nhau'); });
});

// ---------------- Kết quả từng câu (rules bản 6, Chính sách bảo mật 2026-12-07) ----------------
const tinCau = (o) => ({ loai: 'ttv-ket-qua', chuongTrinh: 'nguphap', bai: 'bai-5', hoatDong: 'tro-1', soTroChoi: 3, diem: 3, diemToiDa: 4, sao: 2, thoiGianGiay: 60, ketQua: 'hoan-thanh',
  cau: [{ ma: 'cau-1', tu: 'xin chào', dung: true, mang: 'tu-vung' }, { ma: 'cau-2', tu: 'cảm ơn', dung: false, mang: 'tu-vung', loi: 'dau-thanh' }, { ma: 'cau-3', dung: false }], ...o });
test('kết quả từng câu: ghi cùng lượt, chỉ mã câu/đúng sai/loại lỗi, chỉ chủ tài khoản đọc', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);                       // có bảng xếp hạng: lượt ghi nhiều tài liệu nhất
  await assertSucceeds(ghiBangCong(a, 'a', tinCau({})));
  const ds = await assertSucceeds(getDocs(collection(a, 'users/a/hoSo/chinh/chiTiet')));
  if (ds.size !== 1) throw new Error('phải có 1 dòng chiTiet');
  const d = ds.docs[0].data();
  if (d.cau !== 'cau-1:1;cau-2:0:dau-thanh;cau-3:0') throw new Error('chuỗi cau sai: ' + d.cau);
  if (JSON.stringify(d).includes('xin chào') || 'tu' in d || 'mang' in d) throw new Error('lưu thừa chữ đích/mảng');
  const ls = await getDocs(collection(a, 'users/a/hoSo/chinh/lichSu'));
  if (ls.docs[0].id !== ds.docs[0].id) throw new Error('chiTiet phải cùng mã với lichSu');
  // 40 câu (tối đa) vẫn ghi được
  await assertSucceeds(ghiBangCong(a, 'a', tinCau({ hoatDong: 'tro-2', cau: Array.from({ length: 45 }, (_, i) => ({ ma: 'cau-dai-dai-dai-dai-dai-dai-dai-dai-' + i, dung: false, loi: 'ngu-phap' })) })));
  // Người khác và quản trị viên không đọc được
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'admins', 'qt'), { ten: 'Quản trị' }); });
  const qt = nguoi('qt', 'qt@x.org');
  await assertSucceeds(getDocs(collection(qt, 'users/a/hoSo/chinh/lichSu')));
  await assertFails(getDocs(collection(qt, 'users/a/hoSo/chinh/chiTiet')));
  await assertFails(getDoc(doc(qt, 'users/a/hoSo/chinh/chiTiet/' + ds.docs[0].id)));
  await assertFails(getDocs(collection(nguoi('b', 'b@x.org'), 'users/a/hoSo/chinh/chiTiet')));
  // Không sửa được; chủ tài khoản xoá được
  await assertFails(updateDoc(ds.docs[0].ref, { cau: 'cau-1:1' }));
  await assertSucceeds(deleteDoc(ds.docs[0].ref));
});
test('kết quả từng câu: chặn chữ tự do, trường thừa, quá dài, ghi lẻ không có lượt chơi', async () => {
  const a = nguoi('a', 'a@x.org');
  await taoTaiKhoanVaHoSo(a, 'a', {}, LON);
  await assertFails(ghiBangCong(a, 'a', tinCau({}), undefined, undefined, { cau: 'cau-1:1;tôi muốn ăn phở' }));     // chữ người học
  await assertFails(ghiBangCong(a, 'a', tinCau({}), undefined, undefined, { cau: 'cau-1:0:sai-gi-do' }));          // loại lỗi lạ
  await assertFails(ghiBangCong(a, 'a', tinCau({}), undefined, undefined, { tu: 'xin chào' }));                    // trường thừa
  await assertFails(ghiBangCong(a, 'a', tinCau({}), undefined, undefined, { cau: Array.from({ length: 41 }, (_, i) => 'c' + i + ':1').join(';') })); // 41 câu
  await assertFails(ghiBangCong(a, 'a', tinCau({}), undefined, undefined, { bai: 'bai-khac' }));                  // không khớp lượt
  // Ghi lẻ một dòng chiTiet không kèm lượt chơi
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh/chiTiet/x1'), { thoiDiem: serverTimestamp(), chuongTrinh: 'nguphap', bai: 'bai-5', hoatDong: 'tro-1', cau: 'cau-1:1' }));
  // Ghi chồng lên lượt cũ đã có
  await assertSucceeds(ghiBangCong(a, 'a', tinCau({ cau: undefined })));
  const ls = await getDocs(collection(a, 'users/a/hoSo/chinh/lichSu'));
  await assertFails(setDoc(doc(a, 'users/a/hoSo/chinh/chiTiet/' + ls.docs[0].id), { thoiDiem: serverTimestamp(), chuongTrinh: 'nguphap', bai: 'bai-5', hoatDong: 'tro-1', cau: 'cau-1:1' }));
  // Không gửi cau thì không có dòng chiTiet
  const ct = await getDocs(collection(a, 'users/a/hoSo/chinh/chiTiet'));
  if (!ct.empty) throw new Error('không gửi cau mà vẫn có chiTiet');
});

// ---------------- Bản 7: phiếu khảo sát phụ huynh ẩn danh (16-12-2026) ----------------
// Giống đúng những gì khao-sat/phu-huynh/phieu.js gửi lên (chỉ mã, luc do máy chủ ghi, không uid)
const phieu = (o = {}) => ({ phienBan: 'ph-2026-1', luc: serverTimestamp(), c1: 'ON', c2: 'k2', c3: ['l-k3', 'l7-8'], c4: 'TDSB', c5: ['vi', 'en'],
  c6hieu: 'kha', c6noi: 'chut', c6doc: 'chua', c6viet: 'chua', c7: 'lan', c8: ['cong-dong', 'nha'], c9: 'co', c10: 'nhom-lon',
  c11: 'co-le-khong', c12: 'co', c13: ['ong-ba', 'tu-hao'], c14: 'Ở trường con hay bị hỏi là người Trung Quốc.', ...o });
const boTruong = (o, ...k) => { const x = { ...o }; k.forEach((t) => delete x[t]); return x; };
const traLoi = (db, ma = 'phuHuynh-2026') => collection(db, 'khaoSat', ma, 'traLoi');

test('bản 7: khách (không đăng nhập) gửi được phiếu đúng khuôn; người đăng nhập cũng gửi được', async () => {
  const khach = env.unauthenticatedContext().firestore();
  await assertSucceeds(addDoc(traLoi(khach), phieu()));
  await assertSucceeds(addDoc(traLoi(khach), boTruong(phieu({ c1: 'QC', c9: 'chua' }), 'c4', 'c10', 'c14')));   // không có câu 4, 10, 14
  await assertSucceeds(addDoc(traLoi(khach), phieu({ c8: ['chua'], c15: 'x'.repeat(1000), c4: 'kmtl' })));
  await assertSucceeds(addDoc(traLoi(nguoi('a', 'a@x.org')), phieu()));
});

test('bản 7: phiếu sai khuôn bị chặn', async () => {
  const k = env.unauthenticatedContext().firestore();
  await assertFails(addDoc(traLoi(k), phieu({ uid: 'abc' })));                         // trường thừa
  await assertFails(addDoc(traLoi(k), phieu({ trinhDuyet: 'Safari' })));
  await assertFails(addDoc(traLoi(k), phieu({ c1: 'Ontario' })));                      // chữ hiển thị thay vì mã
  await assertFails(addDoc(traLoi(k), phieu({ c1: 'BC' })));                           // có học khu mà không ở Ontario
  await assertFails(addDoc(traLoi(k), phieu({ c4: 'Trường Lê Lợi' })));                 // học khu lạ
  await assertFails(addDoc(traLoi(k), boTruong(phieu(), 'c10')));                      // câu 9 "có" mà thiếu câu 10
  await assertFails(addDoc(traLoi(k), phieu({ c9: 'chua' })));                          // câu 9 "chưa" mà có câu 10
  await assertFails(addDoc(traLoi(k), phieu({ c13: ['ong-ba', 'tu-hao', 'ban'] })));    // quá 2 lựa chọn
  await assertFails(addDoc(traLoi(k), phieu({ c13: ['ban', 'ban'] })));                // lặp
  await assertFails(addDoc(traLoi(k), phieu({ c3: [] })));
  await assertFails(addDoc(traLoi(k), phieu({ c3: 'l-k3' })));                          // phải là danh sách
  await assertFails(addDoc(traLoi(k), phieu({ c8: ['chua', 'nha'] })));                // "chưa học" đi cùng lựa chọn khác
  await assertFails(addDoc(traLoi(k), phieu({ c6doc: 3 })));
  await assertFails(addDoc(traLoi(k), boTruong(phieu(), 'c12')));                      // thiếu câu bắt buộc
  await assertFails(addDoc(traLoi(k), phieu({ c14: 'x'.repeat(1001) })));              // quá 1000 ký tự
  await assertFails(addDoc(traLoi(k), phieu({ c15: '' })));                            // chuỗi rỗng không lưu
  await assertFails(addDoc(traLoi(k), phieu({ luc: new Date() })));                    // thời điểm phải do máy chủ ghi
  await assertFails(addDoc(traLoi(k), phieu({ phienBan: 'ph-9' })));
  await assertFails(addDoc(traLoi(k, 'phieuKhac-2026'), phieu()));                     // phiếu chưa mở
  await assertFails(setDoc(doc(k, 'khaoSat', 'phuHuynh-2026'), { ten: 'x' }));         // không ghi tài liệu gốc
});

test('bản 7: chỉ quản trị viên đọc; không ai sửa, không ai xoá', async () => {
  const k = env.unauthenticatedContext().firestore();
  const ref = await addDoc(traLoi(k), phieu());
  await assertFails(getDoc(ref));
  await assertFails(getDocs(traLoi(k)));
  const a = nguoi('a', 'a@x.org');
  await assertFails(getDoc(doc(a, ref.path)));
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'admins', 'qt'), { ten: 'Quản trị' }); });
  const qt = nguoi('qt', 'qt@x.org');
  await assertSucceeds(getDoc(doc(qt, ref.path)));
  await assertSucceeds(getDocs(traLoi(qt)));
  // Bảng theo dõi đếm số phiếu có ghi câu tự do mà không tải chữ về
  const dem = await assertSucceeds(getCountFromServer(query(traLoi(qt), where('c14', '!=', null))));
  if (dem.data().count !== 1) throw new Error('đếm câu 14 sai');
  await assertFails(updateDoc(doc(qt, ref.path), { c2: 'k1' }));
  await assertFails(deleteDoc(doc(qt, ref.path)));
  await assertFails(updateDoc(doc(k, ref.path), { c2: 'k1' }));
  await assertFails(deleteDoc(doc(k, ref.path)));
  await assertFails(setDoc(doc(k, ref.path), phieu()));                                // ghi đè = sửa
});
