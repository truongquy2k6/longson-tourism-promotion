import { language, setLanguage } from '../i18n';
import './LanguageSwitch.css';
export default function LanguageSwitch() {
  return <div className="language-switch" role="group" aria-label="Language / Ngôn ngữ">
    <button type="button" lang="vi" aria-pressed={language === 'vi'} onClick={() => language !== 'vi' && setLanguage('vi')}>VI</button>
    <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => language !== 'en' && setLanguage('en')}>EN</button>
  </div>;
}
