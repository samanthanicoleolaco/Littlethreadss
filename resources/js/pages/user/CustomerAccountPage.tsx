import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "../../lib/store";
import { Camera, Eye, EyeOff, KeyRound, LogOut, Save, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export const Route = createFileRoute("/customeraccountpage")({
  head: () => ({ meta: [{ title: "My Profile — LittleReads" }] }),
  component: CustomerAccountPage,
});

function CustomerAccountPage() {
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const nameParts = (user?.name ?? "").split(" ");
  const [firstName, setFirstName] = useState(nameParts[0] ?? "");
  const [middleName, setMiddleName] = useState(nameParts.length === 3 ? nameParts[1] : "");
  const [lastName, setLastName] = useState(nameParts.length >= 2 ? nameParts[nameParts.length - 1] : "");
  const [sex, setSex] = useState(user?.sex ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [profileSaving, setProfileSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!user) navigate({ to: "/auth" });
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    setUser(null);
    navigate({ to: "/" });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = [firstName, middleName, lastName].filter(Boolean).join(" ");
    setProfileSaving(true);
    try {
      const res = await axios.put("/api/user/profile", {
        name: fullName,
        sex: sex || null,
        phone: phone || null,
        address: address || null,
      });
      setUser({ ...user, ...res.data.user });
      toast.success("Profile saved!");
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? err?.response?.data?.errors?.phone?.[0] ?? "Failed to save profile.";
      toast.error(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords don't match.");
      return;
    }
    setPwSaving(true);
    try {
      await axios.post("/api/user/change-password", {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      toast.success("Password changed!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to change password.");
    } finally {
      setPwSaving(false);
    }
  };

  const handleProfileImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await axios.post("/api/user/profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUser({ ...user, ...res.data.user });
      toast.success("Profile picture updated!");
    } catch {
      toast.error("Failed to upload image.");
    }
  };

  const inputClass = "w-full h-12 px-4 rounded-2xl bg-sky-50 border border-sky-100 outline-none text-sm font-semibold text-slate-700 focus:bg-white focus:ring-4 ring-sky-100 transition-all placeholder:text-slate-300";
  const labelClass = "text-[10px] font-black uppercase tracking-[0.18em] text-sky-400 ml-1";

  return (
    <div className="min-h-screen bg-[#F0F9FF] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-sky-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#0EA5E9] to-sky-300 grid place-items-center text-white text-3xl font-display font-bold shadow-md overflow-hidden">
              {user.profile_image
                ? <img src={user.profile_image} className="w-full h-full object-cover" alt="Profile" />
                : user.name.charAt(0).toUpperCase()
              }
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#0EA5E9] text-white grid place-items-center shadow-md hover:bg-[#0284C7] transition-colors border-2 border-white"
              title="Change profile picture"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleProfileImage} />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-3xl font-bold text-slate-800">{user.name}</h1>
            <p className="text-slate-400 text-sm font-medium mt-1">{user.email}</p>
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-sky-100 text-[#0EA5E9] text-[10px] font-black uppercase tracking-wider">
              {user.role} member
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="shrink-0 h-10 px-5 rounded-full bg-rose-50 text-rose-500 text-sm font-bold flex items-center gap-2 hover:bg-rose-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="max-w-3xl mx-auto px-6 pb-4 flex items-center gap-2 text-xs text-slate-400 font-medium">
          <Link to="/" className="hover:text-[#0EA5E9] transition-colors">Home</Link>
          <span>/</span>
          <span className="text-slate-600">My Profile</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 mt-8 space-y-6">
        {/* Personal Information */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm overflow-hidden">
          <div className="px-8 py-5 border-b border-sky-50 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0EA5E9] grid place-items-center">
              <User className="w-4 h-4" />
            </div>
            <h2 className="font-display font-bold text-slate-800 text-lg">Personal Information</h2>
          </div>

          <form onSubmit={handleProfileSave} className="p-8 space-y-6">
            <div className="grid sm:grid-cols-3 gap-5">
              <div className="space-y-2">
                <label className={labelClass}>First Name</label>
                <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="e.g. Joshua" className={inputClass} required />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Middle Name <span className="normal-case font-medium text-slate-300">(Optional)</span></label>
                <input value={middleName} onChange={e => setMiddleName(e.target.value)} placeholder="e.g. Santos" className={inputClass} />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Last Name</label>
                <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="e.g. Adante" className={inputClass} required />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className={labelClass}>Sex</label>
                <select value={sex} onChange={e => setSex(e.target.value)} className={inputClass + " appearance-none cursor-pointer"}>
                  <option value="">Select sex</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Phone Number</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. 09171234567" className={inputClass} type="tel" />
              </div>
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Email Address</label>
              <input value={user.email} readOnly className={inputClass + " opacity-50 cursor-not-allowed"} />
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Delivery Address</label>
              <textarea
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="e.g. 123 Sampaguita St., Barangay Uno, Manila"
                rows={3}
                className="w-full px-4 py-3 rounded-2xl bg-sky-50 border border-sky-100 outline-none text-sm font-semibold text-slate-700 focus:bg-white focus:ring-4 ring-sky-100 transition-all resize-none placeholder:text-slate-300"
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={profileSaving} className="h-11 px-8 rounded-full bg-[#0EA5E9] text-white text-sm font-bold flex items-center gap-2 hover:bg-[#0284C7] transition-colors shadow-sm disabled:opacity-60">
                <Save className="h-4 w-4" />
                {profileSaving ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="bg-white rounded-3xl border border-sky-100 shadow-sm overflow-hidden">
          <div className="px-8 py-5 border-b border-sky-50 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0EA5E9] grid place-items-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <h2 className="font-display font-bold text-slate-800 text-lg">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordChange} className="p-8 space-y-5">
            <div className="space-y-2">
              <label className={labelClass}>Current Password</label>
              <div className="relative">
                <input type={showCurrent ? "text" : "password"} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="Enter current password" className={inputClass + " pr-12"} required />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className={labelClass}>New Password</label>
                <div className="relative">
                  <input type={showNew ? "text" : "password"} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min. 8 characters" className={inputClass + " pr-12"} minLength={8} required />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Confirm New Password</label>
                <div className="relative">
                  <input type={showConfirm ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat new password" className={inputClass + " pr-12"} required />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={pwSaving} className="h-11 px-8 rounded-full bg-[#0EA5E9] text-white text-sm font-bold flex items-center gap-2 hover:bg-[#0284C7] transition-colors shadow-sm disabled:opacity-60">
                <KeyRound className="h-4 w-4" />
                {pwSaving ? "Saving…" : "Change Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
