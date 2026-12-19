export type Lang = 'vi' | 'en'
const vi = {
  switch: 'English', switchTo: 'en' as Lang, locale: 'vi',
  title: 'Log này có gì khác thường?', lead: 'Hàng nghìn dòng log được gom về vài chục mẫu. Đặt cạnh log lúc bình thường để thấy ngay điều mới.',
  now: 'Log cần xem', usual: 'Log lúc bình thường', optional: 'không bắt buộc', open: 'Mở tệp', paste: 'Dán log', sample: 'Dùng log mẫu', clear: 'Bỏ', use: 'Đọc log', cancel: 'Đóng',
  lines: (n: number) => `${n.toLocaleString('vi')} dòng`, drop: 'Thả tệp log vào đây', private: 'Log được đọc ngay trong trình duyệt và không gửi đi đâu.',
  summary: (a: number, b: number) => `${a.toLocaleString('vi')} thông điệp, ${b.toLocaleString('vi')} mẫu`,
  states: { new: 'Chưa từng thấy', more: 'Nhiều hơn hẳn', same: 'Như thường lệ', gone: 'Không còn thấy' }, all: 'Mọi mẫu',
  hints: { new: 'Không có dòng nào như vậy trong log lúc bình thường.', more: 'Ít nhất gấp đôi tỉ lệ thường ngày, và khó là ngẫu nhiên.', same: '', gone: 'Có trong log bình thường nhưng vắng mặt ở đây.' },
  times: (x: number) => `gấp ${x.toLocaleString('vi', { maximumFractionDigits: 1 })} lần`, search: 'Tìm trong mẫu', none: 'Không có mẫu nào khớp.', level: { error: 'lỗi', warn: 'cảnh báo', other: '' },
  example: 'Dòng gốc', more: (n: number) => `và ${n.toLocaleString('vi')} giá trị khác`, line: 'dòng', csv: 'Tải CSV', when: 'Số lần theo thời gian', noUsual: 'Thêm log lúc bình thường để biết mẫu nào là mới.', problem: 'Tệp này không phải văn bản hoặc lớn hơn 60 MB.', code: 'Mã nguồn và kết quả đo',
  before: (n: number) => `${n.toLocaleString('vi')} lần trong log bình thường`,
}
const en: typeof vi = {
  switch: 'Tiếng Việt', switchTo: 'vi', locale: 'en',
  title: 'What is unusual in this log?', lead: 'Thousands of log lines become a few dozen patterns. Put an ordinary log next to it to see what is new.',
  now: 'Log to inspect', usual: 'Ordinary log', optional: 'optional', open: 'Open file', paste: 'Paste log', sample: 'Use the sample logs', clear: 'Remove', use: 'Read log', cancel: 'Close',
  lines: (n) => `${n.toLocaleString('en')} lines`, drop: 'Drop a log file here', private: 'Logs are read in your browser and sent nowhere.',
  summary: (a, b) => `${a.toLocaleString('en')} messages, ${b.toLocaleString('en')} patterns`,
  states: { new: 'Never seen before', more: 'Far more often', same: 'As usual', gone: 'Missing' }, all: 'All patterns',
  hints: { new: 'The ordinary log has no line like these.', more: 'At least twice the usual share, and unlikely to be chance.', same: '', gone: 'In the ordinary log but absent here.' },
  times: (x) => `${x.toLocaleString('en', { maximumFractionDigits: 1 })} times as often`, search: 'Search patterns', none: 'No pattern matches.', level: { error: 'error', warn: 'warning', other: '' },
  example: 'Original line', more: (n) => `and ${n.toLocaleString('en')} other values`, line: 'line', csv: 'Download CSV', when: 'Count over time', noUsual: 'Add an ordinary log to learn which patterns are new.', problem: 'This file is not text, or it is larger than 60 MB.', code: 'Source code and measurements',
  before: (n) => `${n.toLocaleString('en')} times in the ordinary log`,
}
export const texts = { vi, en }
