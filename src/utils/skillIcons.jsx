import {
  FaPython, FaJs, FaReact, FaHtml5, FaCss3Alt, FaJava, FaPhp, FaSwift,
  FaNodeJs, FaDatabase, FaCode,
  FaPaintBrush, FaFigma, FaPalette,
  FaCamera, FaVideo,
  FaMusic, FaGuitar, FaMicrophone,
  FaChartLine, FaBriefcase, FaFileExcel, FaFilePowerpoint, FaFileWord,
  FaLanguage, FaBook,
} from "react-icons/fa";
import { SiCplusplus, SiSharp } from "react-icons/si";

// Ordered keyword -> icon table. The FIRST match against the skill's title
// (then description) wins, so more specific keywords should stay near the
// top. This replaces the old behaviour where every skill in a category
// (e.g. every single "Programming" skill) rendered the same fixed icon
// regardless of what the skill actually was.
const KEYWORD_ICON_MAP = [
  [/python/i, FaPython],
  [/react/i, FaReact],
  [/node(\.js)?/i, FaNodeJs],
  [/javascript|js\b/i, FaJs],
  [/html/i, FaHtml5],
  [/css/i, FaCss3Alt],
  [/java\b/i, FaJava],
  [/php/i, FaPhp],
  [/swift/i, FaSwift],
  [/c\+\+/i, SiCplusplus],
  [/c#|csharp/i, SiSharp],
  [/sql|database/i, FaDatabase],
  [/photoshop/i, FaPaintBrush],
  [/illustrator/i, FaPaintBrush],
  [/figma/i, FaFigma],
  [/graphic|design|logo|branding/i, FaPaintBrush],
  [/photo/i, FaCamera],
  [/video|film|editing/i, FaVideo],
  [/guitar/i, FaGuitar],
  [/sing|vocal|microphone/i, FaMicrophone],
  [/music|piano|instrument/i, FaMusic],
  [/excel|spreadsheet/i, FaFileExcel],
  [/powerpoint|slide|presentation/i, FaFilePowerpoint],
  [/word|document|writing|essay/i, FaFileWord],
  [/business|marketing|finance|accounting/i, FaBriefcase],
  [/data|analytics|statistics/i, FaChartLine],
  [/language|french|spanish|german|yoruba|igbo|hausa|translation/i, FaLanguage],
  [/tutor|teach|lesson|study/i, FaBook],
];

// Sensible fallback per category, only used when no keyword in the title or
// description matched anything above.
const CATEGORY_FALLBACK = {
  programming: FaCode,
  design: FaPalette,
  photography: FaCamera,
  music: FaMusic,
  business: FaBriefcase,
  language: FaLanguage,
  data: FaChartLine,
  presentation: FaFilePowerpoint,
  writing: FaFileWord,
};

export function getSkillIcon(skill) {
  const haystack = `${skill?.title || ""} ${skill?.description || ""}`;

  for (const [pattern, Icon] of KEYWORD_ICON_MAP) {
    if (pattern.test(haystack)) {
      return Icon;
    }
  }

  return CATEGORY_FALLBACK[skill?.category] || FaCode;
}

// Back-compat named export some components previously imported directly.
export const skillIcons = CATEGORY_FALLBACK;

export default getSkillIcon;
