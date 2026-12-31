import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { getAccountSettings, saveLanguage } from "../settingsService";
import { rememberOnboardingLanguage } from "../../../i18n/onboardingText";

const languages = [
  { code: "kn", label: "ಕನ್ನಡ (Kannada)", description: "Kannada language support" },
  { code: "en", label: "English", description: "Default platform language" },
  { code: "hi", label: "हिंदी (Hindi)", description: "Hindi language support" },
];

export default function LanguageSettings() {
  const [selected, setSelected] = useState("en");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let ignore = false;
    getAccountSettings()
      .then((response) => {
        const saved = response?.data?.data?.user?.preferredLanguage;
        if (!ignore && saved) {
          setSelected(saved);
          // Onboarding (shown when signed out) reads this.
          rememberOnboardingLanguage(saved);
        }
      })
      .catch(() => {
        // Keep default "en" if this fails -- non-critical.
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleSave = async () => {
    try {
      await saveLanguage(selected);
      // Keep the signed-out screens in the same language.
      rememberOnboardingLanguage(selected);
      setMsg("Language preference saved successfully");
      setTimeout(() => setMsg(""), 3000);
    } catch {
      setMsg("Failed to save language preference");
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Language Settings</h2>
      <p className="text-sm text-gray-500 mb-5">Select Language</p>

      <div className="flex flex-col gap-3 mb-6">
        {languages.map((lang) => (
          <div
            key={lang.code}
            onClick={() => setSelected(lang.code)}
            className={`border rounded-lg p-4 cursor-pointer transition-colors
              ${selected === lang.code
                ? "border-gray-900 bg-white"
                : "border-gray-200 hover:bg-gray-50"
              }`}
          >
            <p className="text-sm font-medium">{lang.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{lang.description}</p>
          </div>
        ))}
      </div>

      {msg && <p className="text-sm text-green-600 mb-3">{msg}</p>}

      <button
        onClick={handleSave}
        className="flex items-center gap-2 bg-[#b91c1c] text-white px-5 py-2 rounded-lg text-sm font-medium cursor-pointer"
      >
        <Save size={15} />
        Save Language Preference
      </button>
    </div>
  );
}