import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Globe, CreditCard, HelpCircle, LogOut } from "lucide-react";
import AccountSettings from "../components/AccountSettings";
import LanguageSettings from "../components/LanguageSettings";
import MembershipBilling from "../components/MembershipBilling";
import HelpSupport from "../components/HelpSupport";

const tabs = [
  { key: "account",    label: "Account Settings",    icon: Lock },
  { key: "language",   label: "Language Settings",   icon: Globe },
  { key: "membership", label: "Membership & Billing", icon: CreditCard },
  { key: "help",       label: "Help & Support",       icon: HelpCircle },
];

const visibleTabs = tabs;

export default function Settings() {
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const initialTab = tabs.some((tab) => tab.key === requestedTab) ? requestedTab : "account";
  const [activeTab, setActiveTab] = useState(initialTab);
  const navigate = useNavigate();

  const handleLogout = () => {
    // reuse your existing logout logic / clear auth state
    navigate("/logout");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "account":    return <AccountSettings />;
      case "language":   return <LanguageSettings />;
      case "membership": return <MembershipBilling />;
      case "help":       return <HelpSupport />;
      default:           return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="mb-1 text-2xl font-bold">Settings</h1>
        <p className="mb-6 text-sm text-gray-500">
          Manage your account, privacy, notifications, membership, and security preferences
        </p>

        <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-start">
        {/* Sidebar */}
        <div className="w-full shrink-0 rounded-xl bg-white p-4 shadow-sm lg:min-h-[420px] lg:w-64">
          <div className="flex h-full flex-col justify-between">
          <nav className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:flex lg:flex-col">
            {visibleTabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left w-full cursor-pointer
                  ${activeTab === key
                    ? "bg-[#b91c1c] text-white"
                    : "text-gray-700 hover:bg-gray-100"
                  }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>

          <div className="border-t pt-4 mt-6">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600 px-4 py-2 w-full cursor-pointer"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
          </div>
        </div>

        {/* Content panel */}
        <div className="min-h-[420px] min-w-0 w-full flex-1 rounded-xl bg-white p-5 shadow-sm sm:p-8">
          {renderContent()}
        </div>
        </div>
      </div>
    </div>
  );
}
