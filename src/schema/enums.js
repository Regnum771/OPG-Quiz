// Controlled vocabulary — frozen enums. Every annotation field binds to these.
// Each entry: { value, en, vi } so templates can render bilingual stems.

export const VIEW = [
  { value: 'panoramic', en: 'Panoramic', vi: 'Phim toàn cảnh' },
  { value: 'periapical', en: 'Periapical', vi: 'Phim quanh chóp' },
  { value: 'cbct_ref', en: 'CBCT reference', vi: 'CT Cone Beam (tham chiếu)' },
];

export const QUALITY_FLAGS = [
  { value: 'adequate', en: 'Adequate', vi: 'Đạt yêu cầu' },
  { value: 'patient_movement', en: 'Movement blur', vi: 'Mờ do cử động' },
  { value: 'positioning_error', en: 'Positioning error', vi: 'Sai tư thế' },
  { value: 'ghost_artifact', en: 'Ghost image present', vi: 'Có ảnh ma' },
  { value: 'overlap_obscuring', en: 'Overlapping structures', vi: 'Chồng lấp cấu trúc' },
  { value: 'underexposed', en: 'Underexposed', vi: 'Thiếu sáng' },
  { value: 'overexposed', en: 'Overexposed', vi: 'Dư sáng' },
];

export const CATEGORY = [
  { value: 'anatomy', en: 'Anatomical structure', vi: 'Cấu trúc giải phẫu' },
  { value: 'tooth', en: 'Tooth / dental', vi: 'Răng' },
  { value: 'pathology', en: 'Pathology', vi: 'Bệnh lý' },
  { value: 'artifact', en: 'Artifact / shadow', vi: 'Nhiễu ảnh / bóng mờ' },
];

export const REGION = [
  { value: 'maxilla_right', en: 'Maxilla right', vi: 'Hàm trên phải' },
  { value: 'maxilla_left', en: 'Maxilla left', vi: 'Hàm trên trái' },
  { value: 'maxilla_midline', en: 'Maxilla midline', vi: 'Hàm trên đường giữa' },
  { value: 'mandible_right', en: 'Mandible right', vi: 'Hàm dưới phải' },
  { value: 'mandible_left', en: 'Mandible left', vi: 'Hàm dưới trái' },
  { value: 'mandible_midline', en: 'Mandible midline', vi: 'Hàm dưới đường giữa' },
  { value: 'tmj_right', en: 'TMJ right', vi: 'Khớp thái dương hàm phải' },
  { value: 'tmj_left', en: 'TMJ left', vi: 'Khớp thái dương hàm trái' },
  { value: 'skull_base', en: 'Skull base / other', vi: 'Nền sọ / khác' },
];

export const DENSITY = [
  { value: 'radiopaque', en: 'Radiopaque', vi: 'Cản quang' },
  { value: 'radiolucent', en: 'Radiolucent', vi: 'Thấu quang' },
  { value: 'mixed', en: 'Mixed', vi: 'Hỗn hợp' },
];

// Master anatomy term list (the dentist picks from this, no free-typing).
export const ANATOMY_LABELS = [
  // dental
  { value: 'enamel', en: 'Enamel', vi: 'Men răng' },
  { value: 'dentin', en: 'Dentin', vi: 'Ngà răng' },
  { value: 'pulp', en: 'Pulp chamber/canal', vi: 'Buồng tủy / ống tủy' },
  { value: 'cementum', en: 'Cementum', vi: 'Xê măng chân răng' },
  { value: 'pdl_space', en: 'PDL space', vi: 'Khoảng dây chằng nha chu' },
  { value: 'lamina_dura', en: 'Lamina dura', vi: 'Lá cứng' },
  { value: 'alveolar_crest', en: 'Alveolar crest', vi: 'Mào xương ổ răng' },
  { value: 'furcation', en: 'Furcation', vi: 'Vùng chẽ chân răng' },
  // maxilla
  { value: 'maxillary_sinus', en: 'Maxillary sinus', vi: 'Xoang hàm trên' },
  { value: 'sinus_floor', en: 'Sinus floor', vi: 'Sàn xoang hàm' },
  { value: 'nasal_cavity', en: 'Nasal cavity', vi: 'Hốc mũi' },
  { value: 'nasal_septum', en: 'Nasal septum', vi: 'Vách mũi' },
  { value: 'inferior_concha', en: 'Inferior nasal concha', vi: 'Cuốn mũi dưới' },
  { value: 'anterior_nasal_spine', en: 'Anterior nasal spine', vi: 'Gai mũi trước' },
  { value: 'hard_palate', en: 'Hard palate / nasal floor', vi: 'Khẩu cái cứng / sàn mũi' },
  { value: 'incisive_foramen', en: 'Incisive foramen', vi: 'Lỗ răng cửa' },
  { value: 'pterygomaxillary_fissure', en: 'Pterygomaxillary fissure', vi: 'Khe chân bướm hàm' },
  { value: 'maxillary_tuberosity', en: 'Maxillary tuberosity', vi: 'Lồi củ hàm trên' },
  { value: 'zygomatic_process', en: 'Zygomatic process/arch', vi: 'Mỏm gò má / cung tiếp' },
  { value: 'hamulus', en: 'Pterygoid hamulus', vi: 'Móc chân bướm' },
  // mandible
  { value: 'ian_canal', en: 'Inferior alveolar canal', vi: 'Ống răng dưới' },
  { value: 'mental_foramen', en: 'Mental foramen', vi: 'Lỗ cằm' },
  { value: 'mandibular_foramen', en: 'Mandibular foramen', vi: 'Lỗ hàm dưới' },
  { value: 'lingula', en: 'Lingula', vi: 'Gai Spix / lưỡi xương' },
  { value: 'mental_ridge', en: 'Mental ridge', vi: 'Gờ cằm' },
  { value: 'mylohyoid_ridge', en: 'Mylohyoid (internal oblique) ridge', vi: 'Đường chéo trong / đường hàm móng' },
  { value: 'external_oblique_ridge', en: 'External oblique ridge', vi: 'Đường chéo ngoài' },
  { value: 'genial_tubercle', en: 'Genial tubercle / lingual foramen', vi: 'Gai cằm / lỗ lưỡi' },
  { value: 'mental_fossa', en: 'Mental fossa', vi: 'Hố cằm' },
  { value: 'submandibular_fossa', en: 'Submandibular fossa', vi: 'Hố dưới hàm' },
  { value: 'coronoid_process', en: 'Coronoid process', vi: 'Mỏm vẹt' },
  { value: 'condyle', en: 'Condyle', vi: 'Lồi cầu' },
  { value: 'mandibular_notch', en: 'Mandibular (sigmoid) notch', vi: 'Khuyết sigma' },
  { value: 'mandibular_angle', en: 'Angle of mandible', vi: 'Góc hàm' },
  { value: 'inferior_border', en: 'Inferior border', vi: 'Bờ dưới xương hàm dưới' },
  { value: 'ramus', en: 'Ramus', vi: 'Cành lên xương hàm dưới' },
  // tmj / skull base
  { value: 'glenoid_fossa', en: 'Glenoid fossa', vi: 'Hõm khớp thái dương' },
  { value: 'articular_eminence', en: 'Articular eminence', vi: 'Lồi khớp' },
  { value: 'styloid_process', en: 'Styloid process', vi: 'Mỏm trâm' },
  { value: 'external_auditory_meatus', en: 'External auditory meatus', vi: 'Ống tai ngoài' },
  // soft tissue / artifacts
  { value: 'soft_palate', en: 'Soft palate / uvula', vi: 'Khẩu cái mềm / lưỡi gà' },
  { value: 'tongue_shadow', en: 'Tongue dorsum shadow', vi: 'Bóng lưng lưỡi' },
  { value: 'airway_shadow', en: 'Airway/pharyngeal space', vi: 'Khoang khí hầu họng' },
  { value: 'hyoid', en: 'Hyoid bone', vi: 'Xương móng' },
  { value: 'ghost_image', en: 'Ghost image', vi: 'Ảnh ma' },
  { value: 'cervical_spine', en: 'Cervical spine', vi: 'Cột sống cổ' },
  { value: 'metal_restoration', en: 'Metallic restoration/implant', vi: 'Phục hồi kim loại / implant' },
  { value: 'earring_jewelry', en: 'Earring / jewelry', vi: 'Bông tai / trang sức' },
];

export const FDI = [
  { value: '18', en: 'Tooth 18', vi: 'R8 trên phải' },
  { value: '28', en: 'Tooth 28', vi: 'R8 trên trái' },
  { value: '38', en: 'Tooth 38', vi: 'R8 dưới trái' },
  { value: '48', en: 'Tooth 48', vi: 'R8 dưới phải' },
];

export const ERUPTION = [
  { value: 'erupted', en: 'Fully erupted', vi: 'Mọc đầy đủ' },
  { value: 'partially_erupted', en: 'Partially erupted', vi: 'Mọc một phần' },
  { value: 'soft_tissue_impaction', en: 'Soft-tissue impaction', vi: 'Kẹt mô mềm' },
  { value: 'partial_bony_impaction', en: 'Partial bony impaction', vi: 'Ngầm xương một phần' },
  { value: 'full_bony_impaction', en: 'Full bony impaction', vi: 'Ngầm xương toàn bộ' },
];

export const WINTER = [
  { value: 'mesioangular', en: 'Mesioangular', vi: 'Nghiêng gần' },
  { value: 'vertical', en: 'Vertical', vi: 'Thẳng đứng' },
  { value: 'horizontal', en: 'Horizontal', vi: 'Nằm ngang' },
  { value: 'distoangular', en: 'Distoangular', vi: 'Nghiêng xa' },
  { value: 'buccolingual', en: 'Bucco/linguo-angular', vi: 'Nghiêng trong/ngoài' },
  { value: 'inverted', en: 'Inverted', vi: 'Đảo ngược' },
];

export const PG_RAMUS = [
  { value: 'I', en: 'Class I — space anterior to ramus', vi: 'Loại I — đủ khoảng trước cành lên' },
  { value: 'II', en: 'Class II — half covered by ramus', vi: 'Loại II — nửa thân kẹt trong cành lên' },
  { value: 'III', en: 'Class III — mostly within ramus', vi: 'Loại III — phần lớn nằm trong cành lên' },
];

export const PG_DEPTH = [
  { value: 'A', en: 'Position A — at/above occlusal plane', vi: 'Độ A — ngang/trên mặt phẳng nhai' },
  { value: 'B', en: 'Position B — between occlusal & cervical', vi: 'Độ B — giữa mặt nhai và cổ răng' },
  { value: 'C', en: 'Position C — below cervical line', vi: 'Độ C — dưới đường cổ răng' },
];

export const PARANT = [
  { value: 'I', en: 'Forceps/elevator only', vi: 'Nhổ bằng kẹp/bẩy, không mở xương' },
  { value: 'II', en: 'Bone removal', vi: 'Mở xương' },
  { value: 'III', en: 'Bone removal + sectioning', vi: 'Mở xương + cắt răng' },
  { value: 'IV', en: 'Complex deep, extensive sectioning', vi: 'Phức tạp, cắt răng nhiều phần' },
];

export const PEDERSON_BAND = [
  { value: 'easy', en: 'Easy (3–4)', vi: 'Dễ' },
  { value: 'moderate', en: 'Moderate (5–6)', vi: 'Trung bình' },
  { value: 'difficult', en: 'Difficult (7–10)', vi: 'Khó' },
];

export const IAN_SIGNS = [
  { value: 'darkening_of_root', en: 'Darkening of root', vi: 'Sậm màu chân răng' },
  { value: 'deflection_of_root', en: 'Deflection of root', vi: 'Lệch hướng chân răng' },
  { value: 'narrowing_of_root', en: 'Narrowing of root', vi: 'Hẹp chân răng' },
  { value: 'dark_bifid_apex', en: 'Dark/bifid apex', vi: 'Chóp sậm/chẻ đôi' },
  { value: 'interruption_of_canal', en: 'Interrupted canal cortical lines', vi: 'Gián đoạn viền ống răng' },
  { value: 'diversion_of_canal', en: 'Diversion of canal', vi: 'Lệch hướng ống răng' },
  { value: 'narrowing_of_canal', en: 'Narrowing of canal', vi: 'Hẹp ống răng' },
  { value: 'none', en: 'No signs', vi: 'Không có dấu hiệu' },
];

export const IAN_PROXIMITY = [
  { value: 'not_close', en: 'Not close', vi: 'Không sát' },
  { value: 'close', en: 'Close (signs present)', vi: 'Sát (có dấu hiệu)' },
  { value: 'superimposed', en: 'Superimposed/indeterminate on 2D', vi: 'Chồng lấp/không xác định trên phim 2D' },
];

export const PATHOLOGY = [
  { value: 'none', en: 'None', vi: 'Không' },
  { value: 'normal_follicle', en: 'Normal follicle (<2.5mm)', vi: 'Túi răng bình thường' },
  { value: 'pericoronal_radiolucency', en: 'Pericoronal radiolucency (>3mm)', vi: 'Thấu quang quanh thân răng' },
  { value: 'dentigerous_cyst', en: 'Dentigerous cyst', vi: 'Nang thân răng' },
  { value: 'okc', en: 'Odontogenic keratocyst', vi: 'Nang sừng do răng' },
  { value: 'ameloblastoma', en: 'Ameloblastoma', vi: 'U nguyên bào men' },
  { value: 'caries_8', en: 'Caries on third molar', vi: 'Sâu răng khôn' },
  { value: 'caries_distal_7', en: 'Caries distal of second molar', vi: 'Sâu mặt xa răng 7' },
  { value: 'bone_loss_distal_7', en: 'Distal bone loss on R7', vi: 'Tiêu xương mặt xa R7' },
  { value: 'root_resorption', en: 'Root resorption', vi: 'Tiêu chân răng' },
  { value: 'pericoronitis', en: 'Pericoronitis (clinical)', vi: 'Viêm quanh thân răng' },
];

export const MALIGNANCY_SUSPICION = [
  { value: 'none', en: 'No suspicious features', vi: 'Không có dấu hiệu nghi ngờ' },
  { value: 'low', en: 'Low — some atypia, monitor', vi: 'Thấp — theo dõi' },
  { value: 'high', en: 'High — red flags, biopsy required', vi: 'Cao — cần sinh thiết' },
];

export const MALIGNANCY_FEATURES = [
  { value: 'none', en: 'No notable features', vi: 'Không có dấu hiệu đáng chú ý', tendency: 'neutral' },
  { value: 'well_defined_corticated', en: 'Well-defined corticated border', vi: 'Bờ rõ, có viền xương', tendency: 'benign' },
  { value: 'smooth_round_shape', en: 'Smooth round/oval shape', vi: 'Hình tròn/bầu dục, bờ nhẵn', tendency: 'benign' },
  { value: 'displaces_teeth', en: 'Displaces adjacent teeth', vi: 'Đẩy lệch răng kế cận', tendency: 'benign' },
  { value: 'displaces_canal', en: 'Displaces/bows IAN canal (intact)', vi: 'Đẩy lệch ống răng dưới (còn nguyên)', tendency: 'benign' },
  { value: 'bone_expansion_remodel', en: 'Expands/remodels bone', vi: 'Phình/tái tạo xương', tendency: 'benign' },
  { value: 'ill_defined_border', en: 'Ill-defined / ragged border', vi: 'Bờ không rõ, nham nhở', tendency: 'malignant' },
  { value: 'moth_eaten', en: 'Moth-eaten pattern', vi: 'Hình ảnh ăn mòn (moth-eaten)', tendency: 'malignant' },
  { value: 'permeative', en: 'Permeative / infiltrative growth', vi: 'Tăng trưởng thâm nhiễm', tendency: 'malignant' },
  { value: 'irregular_shape', en: 'Irregular shape', vi: 'Hình dạng không đều', tendency: 'malignant' },
  { value: 'random_root_resorption', en: 'Random root resorption ("floating teeth")', vi: 'Tiêu chân răng ngẫu nhiên ("răng nổi")', tendency: 'malignant' },
  { value: 'cortical_destruction', en: 'Cortical destruction / perforation', vi: 'Phá hủy/thủng vỏ xương', tendency: 'malignant' },
  { value: 'canal_destruction', en: 'Destruction of canal cortical lines', vi: 'Phá hủy viền ống răng', tendency: 'malignant' },
  { value: 'periosteal_reaction', en: 'Periosteal reaction', vi: 'Phản ứng màng xương', tendency: 'malignant' },
  { value: 'rapid_aggressive', en: 'Rapid/aggressive change vs. prior film', vi: 'Tiến triển nhanh so với phim trước', tendency: 'malignant' },
];

export const REMOVAL_INDICATION = [
  { value: 'none', en: 'No indication (retain/monitor)', vi: 'Không có chỉ định (theo dõi)' },
  { value: 'recurrent_pericoronitis', en: 'Recurrent pericoronitis', vi: 'Viêm quanh thân răng tái phát' },
  { value: 'untreatable_caries', en: 'Untreatable caries', vi: 'Sâu răng không phục hồi được' },
  { value: 'pathology', en: 'Associated cyst/tumor', vi: 'Nang/u liên quan' },
  { value: 'perio_distal_7', en: 'Periodontal disease distal of R7', vi: 'Bệnh nha chu mặt xa R7' },
  { value: 'resorption', en: 'Resorption (of R7 or R8)', vi: 'Tiêu chân răng' },
  { value: 'fracture_line', en: 'In fracture line', vi: 'Nằm trên đường gãy xương' },
  { value: 'pre_treatment', en: 'Pre-radiotherapy/transplant/orthognathic', vi: 'Trước xạ trị/ghép/phẫu thuật chỉnh hàm' },
];

// Fixed action set for decision questions
export const ACTIONS = [
  { value: 'proceed_extraction', en: 'Proceed with extraction', vi: 'Tiến hành nhổ răng' },
  { value: 'order_cbct', en: 'Order CBCT', vi: 'Chỉ định CT Cone Beam' },
  { value: 'monitor', en: 'Monitor / review', vi: 'Theo dõi' },
  { value: 'refer_biopsy', en: 'Refer for biopsy', vi: 'Chuyển sinh thiết' },
  { value: 'refer_specialist', en: 'Refer to specialist', vi: 'Chuyển chuyên khoa' },
];

// Lookup helper: get the {en, vi} entry for a value within an enum array.
export function lookup(enumArr, value) {
  return enumArr.find((e) => e.value === value) || { value, en: value, vi: value };
}

// Map an enum name string -> the array, for generic distractor generation.
export const ENUM_BY_NAME = {
  winter_angulation: WINTER,
  pell_gregory_ramus: PG_RAMUS,
  pell_gregory_depth: PG_DEPTH,
  parant_class: PARANT,
  pederson_band: PEDERSON_BAND,
  eruption_status: ERUPTION,
  ian_proximity: IAN_PROXIMITY,
  malignancy_suspicion: MALIGNANCY_SUSPICION,
  radiographic_density: DENSITY,
};
