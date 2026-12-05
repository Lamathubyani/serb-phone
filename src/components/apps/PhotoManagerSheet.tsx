import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  LogOut,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import {
  getGalleryAdminStatus,
  type SarabPhotoItem,
} from "@/lib/sarab-gallery.functions";

interface PhotoManagerSheetProps {
  photos: SarabPhotoItem[];
  onClose: () => void;
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth || 1200, height: img.naturalHeight || 900 };
      URL.revokeObjectURL(objectUrl);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: 1200, height: 900 });
    };
    img.src = objectUrl;
  });
}

export function PhotoManagerSheet({ photos, onClose }: PhotoManagerSheetProps) {
  const queryClient = useQueryClient();
  const checkAdminFn = useServerFn(getGalleryAdminStatus);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: sessionData, refetch: refetchSession } = useQuery({
    queryKey: ["sarab-session"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user;
    },
  });

  const { data: adminStatus, isLoading: checkingAdmin } = useQuery({
    queryKey: ["sarab-admin-status", sessionData?.id ?? "anon"],
    enabled: Boolean(sessionData),
    queryFn: () => checkAdminFn(),
  });

  const refreshAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ["sarab-photos"] });
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setAuthBusy(true);
    try {
      if (authMode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast.success("تم تسجيل الدخول بنجاح");
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("تحقق من بريدك الإلكتروني لتأكيد الحساب");
      }
      await refetchSession();
      await queryClient.invalidateQueries({ queryKey: ["sarab-admin-status"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر تسجيل الدخول");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOAuth = async (provider: "google" | "lovable") => {
    setAuthBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message || "تعذر تسجيل الدخول");
        return;
      }
      if (result.redirected) return;
      await refetchSession();
      await queryClient.invalidateQueries({ queryKey: ["sarab-admin-status"] });
      toast.success("تم تسجيل الدخول بنجاح");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const startOrder =
        photos.reduce((max, p) => Math.max(max, p.sort_order), -1) + 1;
      let uploadedCount = 0;

      for (let i = 0; i < files.length; i++) {
        const file = files[i]!;
        const dims = await readImageDimensions(file);
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `sarab/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("sarab-gallery")
          .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
        if (uploadErr) throw uploadErr;

        const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
        const { error: insertErr } = await supabase.from("sarab_photos").insert({
          album_name: "ذكريات سرب 🐝",
          title: cleanTitle || "لحظة من ذكريات سرب",
          caption: "أضيفت إلى ألبوم ذكريات سرب",
          location: "الرياض — أكاديمية طويق",
          storage_path: path,
          image_url: null,
          width: dims.width,
          height: dims.height,
          sort_order: startOrder + i,
          is_cover: photos.length === 0 && i === 0,
          taken_at: new Date(file.lastModified || Date.now()).toISOString(),
        });
        if (insertErr) throw insertErr;
        uploadedCount++;
      }

      toast.success(`تم رفع ${uploadedCount} صورة وحفظها في ألبوم ذكريات سرب 🐝`);
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "فشل رفع الصور");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSetCover = async (photoId: string) => {
    setBusyId(photoId);
    try {
      const { error: clearErr } = await supabase
        .from("sarab_photos")
        .update({ is_cover: false })
        .neq("id", photoId);
      if (clearErr) throw clearErr;
      const { error: setErr } = await supabase
        .from("sarab_photos")
        .update({ is_cover: true })
        .eq("id", photoId);
      if (setErr) throw setErr;
      toast.success("تم تحديث صورة غلاف الألبوم");
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر تغيير الغلاف");
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    const current = photos[index];
    const neighbor = photos[targetIdx];
    if (!current || !neighbor) return;
    setBusyId(current.id);
    try {
      const { error: e1 } = await supabase
        .from("sarab_photos")
        .update({ sort_order: targetIdx })
        .eq("id", current.id);
      if (e1) throw e1;
      const { error: e2 } = await supabase
        .from("sarab_photos")
        .update({ sort_order: index })
        .eq("id", neighbor.id);
      if (e2) throw e2;
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر إعادة الترتيب");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (photo: SarabPhotoItem) => {
    setBusyId(photo.id);
    try {
      if (photo.storage_path) {
        await supabase.storage.from("sarab-gallery").remove([photo.storage_path]);
      }
      const { error } = await supabase.from("sarab_photos").delete().eq("id", photo.id);
      if (error) throw error;
      toast.success("تم حذف الصورة من الألبوم");
      await refreshAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تعذر حذف الصورة");
    } finally {
      setBusyId(null);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    await refetchSession();
    toast.success("تم تسجيل الخروج");
  };

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-[#0E0F13] pt-12 pb-6 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <h2 className="text-[15px] font-bold">إدارة ألبوم ذكريات سرب 🐝</h2>
          <p className="text-[11px] text-white/55">رفع، ترتيب، وحذف الصور مع حفظ دائم</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق الإدارة"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
        {!sessionData ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-[12px] leading-relaxed text-white/80">
              سجّل الدخول بحساب مالك المشروع لإضافة صور جديدة أو ترتيب وحذف صور ألبوم «ذكريات سرب 🐝».
            </div>

            <div className="space-y-2.5">
              <Button
                type="button"
                disabled={authBusy}
                onClick={() => handleOAuth("google")}
                className="flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border border-[#8E918F] bg-[#131314] px-3 text-[13px] font-medium text-[#E3E3E3] hover:bg-[#1E1F22]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-[18px] w-[18px] shrink-0"
                  aria-hidden="true"
                >
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                </svg>
                <span>المتابعة عبر Google</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={authBusy}
                onClick={() => handleOAuth("lovable")}
                className="flex h-10 w-full items-center justify-center gap-2.5 rounded-xl border-white/15 bg-white/6 text-[13px] font-medium text-white hover:bg-white/12"
              >
                <LovableMark className="h-[18px] w-[18px]" />
                <span>المتابعة عبر Lovable</span>
              </Button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-white/40">
              <div className="h-px flex-1 bg-white/10" />
              <span>أو بالبريد الإلكتروني</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="البريد الإلكتروني"
                dir="ltr"
                className="w-full rounded-xl border border-white/12 bg-white/6 px-3 py-2.5 text-[13px] text-white placeholder:text-white/40 focus:border-ios-blue focus:outline-none"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة المرور"
                dir="ltr"
                className="w-full rounded-xl border border-white/12 bg-white/6 px-3 py-2.5 text-[13px] text-white placeholder:text-white/40 focus:border-ios-blue focus:outline-none"
              />
              <Button
                type="submit"
                disabled={authBusy}
                className="h-10 w-full rounded-xl bg-ios-blue text-[13px] font-semibold text-white hover:bg-ios-blue/90"
              >
                {authBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : authMode === "signin" ? (
                  "تسجيل الدخول"
                ) : (
                  "إنشاء حساب"
                )}
              </Button>
            </form>

            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}
              className="w-full text-center text-[12px] text-ios-blue hover:underline"
            >
              {authMode === "signin" ? "ليس لديك حساب؟ إنشاء حساب جديد" : "لديك حساب؟ تسجيل الدخول"}
            </button>
          </div>
        ) : checkingAdmin ? (
          <div className="flex flex-col items-center justify-center py-12 text-white/60">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="mt-2 text-[12.5px]">جارٍ التحقق من صلاحيات المالك...</p>
          </div>
        ) : !adminStatus?.isAdmin ? (
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="text-[13.5px] font-semibold text-white">
              تم تسجيل الدخول بحساب {sessionData.email}
            </p>
            <p className="text-[12px] leading-relaxed text-white/65">
              هذا الحساب لا يملك صلاحية تعديل الألبوم. يرجى الدخول بحساب مالك المعرض المعتمد.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={handleSignOut}
              className="w-full border-white/15 bg-white/5 text-white hover:bg-white/12"
            >
              <LogOut className="h-4 w-4" />
              <span>تسجيل الخروج</span>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Owner Status + Multi-Upload */}
            <div className="flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-[12px] text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="truncate font-medium">مالك المعرض · {adminStatus.email}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-[11px] text-white/65 hover:text-white"
              >
                خروج
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleUploadFiles}
              className="hidden"
            />
            <Button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="h-11 w-full rounded-2xl bg-ios-blue text-[13px] font-semibold text-white hover:bg-ios-blue/90"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جارٍ رفع الصور...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="h-4 w-4" />
                  <span>رفع صور جديدة (يدعم اختيار عدة صور)</span>
                </>
              )}
            </Button>

            {/* Existing Photos List with Reorder / Cover / Delete */}
            <div className="space-y-2.5">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5"
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-white">
                      {photo.title || "صورة من ذكريات سرب"}
                    </p>
                    <p className="text-[11px] text-white/55">
                      {photo.is_cover ? "⭐ صورة الغلاف" : `الترتيب #${idx + 1}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={busyId === photo.id || idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="تحريك للأعلى"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-white/80 hover:bg-white/15 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === photo.id || idx === photos.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="تحريك للأسفل"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8 text-white/80 hover:bg-white/15 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === photo.id}
                      onClick={() => handleSetCover(photo.id)}
                      aria-label="تعيين كغلاف"
                      className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                        photo.is_cover
                          ? "bg-ios-amber/25 text-ios-amber"
                          : "bg-white/8 text-white/75 hover:bg-white/15"
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${photo.is_cover ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === photo.id}
                      onClick={() => handleDelete(photo)}
                      aria-label="حذف الصورة"
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-ios-red/20 text-ios-red hover:bg-ios-red hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}