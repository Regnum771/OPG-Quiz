// UI chrome strings, bilingual (EN/VI). Switches with the language toggle.
// Question *content* is localized at the data level (stem_en/vi, enum en/vi);
// this file covers buttons, headers, labels and status text.
//
// Values are a string or a function of args (for counts / interpolation).
// Universally shared tokens (the EN/VI switch itself, "OPG Reader") are left as-is.

const S = {
  // masthead
  brand_tag: { en: 'Panoramic Radiograph Trainer · RHM', vi: 'Luyện đọc phim toàn cảnh · RHM' },
  brand_sub: {
    en: 'Adaptive identification & diagnostic practice — anatomy, third molars · EN/VI',
    vi: 'Luyện nhận diện & chẩn đoán thích ứng — giải phẫu, răng khôn · EN/VI',
  },
  nav_curriculum: { en: '← Curriculum', vi: '← Chương trình' },
  demo_unlock_all: { en: '✨ Demo: unlock all', vi: '✨ Demo: mở tất cả' },
  demo_reset: { en: 'Reset', vi: 'Đặt lại' },
  roi_on: { en: '◉ ROIs ON', vi: '◉ Vùng ROI: BẬT' },
  roi_off: { en: '○ ROIs OFF', vi: '○ Vùng ROI: TẮT' },

  // stat strip
  stat_due: { en: 'Due', vi: 'Đến hạn' },
  stat_seen: { en: 'Seen', vi: 'Đã xem' },
  stat_mastered: { en: 'Mastered', vi: 'Thành thạo' },
  stat_pool: { en: 'Pool', vi: 'Tổng' },

  // stage panels
  radiograph: { en: 'Radiograph', vi: 'Phim X-quang' },
  question: { en: 'Question', vi: 'Câu hỏi' },

  // curriculum map
  curriculum_title: {
    en: (done, total) => `Curriculum · ${done}/${total} modules`,
    vi: (done, total) => `Chương trình · ${done}/${total} mô-đun`,
  },
  start_revision: { en: 'Start Revision →', vi: 'Bắt đầu ôn tập →' },
  revision_locked: { en: 'Complete a module to revise', vi: 'Hoàn thành một mô-đun để ôn tập' },
  synth_meter: {
    en: (n) => `Synthesis diagnosis: ${n} dropdown${n === 1 ? '' : 's'} unlocked — grows as you complete diagnostic modules.`,
    vi: (n) => `Chẩn đoán tổng hợp: đã mở ${n} ô lựa chọn — tăng dần khi bạn hoàn thành các mô-đun chẩn đoán.`,
  },
  status_completed: { en: 'Completed', vi: 'Đã hoàn thành' },
  status_available: { en: 'Ready', vi: 'Sẵn sàng' },
  status_locked: { en: 'Locked', vi: 'Đã khóa' },
  requires: { en: 'Requires:', vi: 'Yêu cầu:' },
  items: { en: (n) => `${n} item${n === 1 ? '' : 's'}`, vi: (n) => `${n} câu` },
  best: { en: (n) => `best ${n}%`, vi: (n) => `tốt nhất ${n}%` },
  no_items: { en: 'No items yet', vi: 'Chưa có câu hỏi' },
  retake_test: { en: 'Retake test', vi: 'Kiểm tra lại' },
  take_test: { en: 'Take test', vi: 'Làm bài kiểm tra' },
  mastery_title: { en: 'Revision mastery (adaptive ability)', vi: 'Mức thành thạo khi ôn tập (năng lực thích ứng)' },

  // test runner
  test_none: {
    en: (name) => `No questions available for ${name} in the current films. Add labelled data with this dimension, then take the test.`,
    vi: (name) => `Chưa có câu hỏi cho ${name} trong các phim hiện có. Hãy thêm dữ liệu gán nhãn cho tiêu chí này rồi làm bài kiểm tra.`,
  },
  back_curriculum: { en: '← Back to curriculum', vi: '← Về chương trình' },
  test_passed: { en: (name) => `Passed — ${name} completed`, vi: (name) => `Đạt — đã hoàn thành ${name}` },
  test_failed: { en: (pct) => `Not yet — need ${pct}% to complete`, vi: (pct) => `Chưa đạt — cần ${pct}% để hoàn thành` },
  correct_count: { en: (c, t) => `${c}/${t} correct`, vi: (c, t) => `đúng ${c}/${t}` },
  unlocked_list: { en: (list) => `🔓 Unlocked: ${list}`, vi: (list) => `🔓 Đã mở: ${list}` },
  test_label: { en: (name) => `TEST · ${name}`, vi: (name) => `KIỂM TRA · ${name}` },

  // question card — generic
  check_answer: { en: 'Check answer', vi: 'Kiểm tra' },
  next_short: { en: 'Next →', vi: 'Tiếp →' },
  next_question: { en: 'Next question →', vi: 'Câu tiếp theo →' },
  click_hint: { en: 'Click the structure on the radiograph to the left.', vi: 'Nhấp vào cấu trúc trên phim bên trái.' },
  canvas_hint: { en: 'CLICK THE STRUCTURE ON THE FILM', vi: 'NHẤP VÀO CẤU TRÚC TRÊN PHIM' },
  roi_placeholder_warn: { en: '⚠ ROIs are placeholders — calibrate to your film', vi: '⚠ Vùng ROI là tạm thời — cần hiệu chỉnh theo phim' },
  img_missing_1: { en: 'place images in', vi: 'đặt ảnh vào' },
  img_missing_2: { en: '(ROI overlays still render so you can calibrate)', vi: '(các vùng ROI vẫn hiển thị để bạn hiệu chỉnh)' },
  verdict_correct: { en: 'Correct', vi: 'Chính xác' },
  verdict_mostly: { en: 'Mostly correct', vi: 'Gần đúng' },
  verdict_review: { en: 'Review this', vi: 'Cần xem lại' },

  // tiers (shown on the tier badge)
  tier_recall: { en: 'Identification & Recall', vi: 'Nhận diện & Ghi nhớ' },
  tier_compare: { en: 'Comparison & Contrast', vi: 'So sánh & Đối chiếu' },
  tier_apply: { en: 'Application & Problem-Solving', vi: 'Ứng dụng & Giải quyết vấn đề' },
  tier_analyze: { en: 'Analysis & Evaluation', vi: 'Phân tích & Đánh giá' },

  // synthesis diagnosis
  synth_title: { en: 'Synthesis diagnosis', vi: 'Chẩn đoán tổng hợp' },
  dimensions: { en: (n) => `${n} dimension${n === 1 ? '' : 's'}`, vi: (n) => `${n} tiêu chí` },
  choose: { en: 'choose…', vi: 'chọn…' },
  submit_diagnosis: { en: 'Submit diagnosis', vi: 'Nộp chẩn đoán' },
  verdict_full: { en: 'Full diagnosis correct', vi: 'Chẩn đoán hoàn toàn đúng' },
  synth_no_data: {
    en: "This tooth has no data for the dimensions you've unlocked yet.",
    vi: 'Răng này chưa có dữ liệu cho các tiêu chí bạn đã mở.',
  },

  // free-text self-assess (reserved)
  self_assess: { en: 'Self-assess:', vi: 'Tự đánh giá:' },
  sa_missed: { en: 'Missed it', vi: 'Chưa được' },
  sa_partly: { en: 'Partly', vi: 'Một phần' },
  sa_gotit: { en: 'Got it', vi: 'Đã nắm' },
  ref_rationale: { en: 'Reference rationale:', vi: 'Lý giải tham khảo:' },
  reasoning_ph: { en: 'Type your reasoning…', vi: 'Nhập lập luận của bạn…' },

  // footers
  validation_err: {
    en: (n) => `⚠ ${n} schema validation error(s) in your data.`,
    vi: (n) => `⚠ ${n} lỗi dữ liệu trong nhãn của bạn.`,
  },
  footer_home: {
    en: (gen, labelled, films) => `Generated ${gen} questions from ${labelled} labelled / ${films} films. Pass a module's Test (≥80%) to unlock it into Revision and grow the synthesis diagnosis.`,
    vi: (gen, labelled, films) => `Đã tạo ${gen} câu hỏi từ ${labelled} phim có nhãn / ${films} phim. Vượt qua bài kiểm tra của mô-đun (≥80%) để mở khóa ôn tập và mở rộng chẩn đoán tổng hợp.`,
  },
  footer_revision: {
    en: (total) => `Revision pool: ${total} questions from completed modules.`,
    vi: (total) => `Kho ôn tập: ${total} câu hỏi từ các mô-đun đã hoàn thành.`,
  },
  revision_empty: {
    en: 'No revision items yet. Complete a module Test to add its questions to the revision pool.',
    vi: 'Chưa có nội dung ôn tập. Hãy vượt qua bài kiểm tra của một mô-đun để thêm câu hỏi vào kho ôn tập.',
  },
};

export function tr(lang, key, ...args) {
  const entry = S[key];
  if (!entry) return key;
  const v = entry[lang] ?? entry.en;
  return typeof v === 'function' ? v(...args) : v;
}

// tier badge helper
export const tierName = (lang, tier) => tr(lang, `tier_${tier}`);
