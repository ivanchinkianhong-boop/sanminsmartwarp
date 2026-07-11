import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  ExternalLink,
  Library,
  Tag,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type FreeBook = {
  title: string;
  author: string;
  category: string;
  price: string;
  link: string;
  cover?: string;
  description?: string;
  languages?: { en?: string; zh?: string; ms?: string };
};

const LANG_OPTIONS: { key: "en" | "zh" | "ms"; flag: string; label: string }[] = [
  { key: "en", flag: "🇬🇧", label: "English" },
  { key: "zh", flag: "🇨🇳", label: "中文" },
  { key: "ms", flag: "🇲🇾", label: "Bahasa Melayu" },
];

const CATEGORY_COLORS: Record<string, string> = {
  Novel: "bg-blue-100 text-blue-800",
  Mystery: "bg-purple-100 text-purple-800",
  Fiction: "bg-pink-100 text-pink-800",
  Horror: "bg-red-100 text-red-800",
  Adventure: "bg-orange-100 text-orange-800",
  Strategy: "bg-amber-100 text-amber-800",
  "Self-Development": "bg-yellow-100 text-yellow-800",
  Educational: "bg-green-100 text-green-800",
  Philosophy: "bg-teal-100 text-teal-800",
};

const BOOK_BG: Record<string, string> = {
  Novel: "bg-blue-50",
  Mystery: "bg-purple-50",
  Fiction: "bg-pink-50",
  Horror: "bg-red-50",
  Adventure: "bg-orange-50",
  Strategy: "bg-amber-50",
  "Self-Development": "bg-yellow-50",
  Educational: "bg-green-50",
  Philosophy: "bg-teal-50",
};

const fadeIn = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function LibraryBook() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [book, setBook] = useState<FreeBook | null>(null);
  const [related, setRelated] = useState<Array<{ book: FreeBook; idx: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [selectedLang, setSelectedLang] = useState<"en" | "zh" | "ms">("en");

  useEffect(() => {
    window.scrollTo(0, 0);
    setImgError(false);
    setSelectedLang("en");
    fetch(`${import.meta.env.BASE_URL}books.json`)
      .then((r) => r.json())
      .then((data: FreeBook[]) => {
        const idx = parseInt(id ?? "");
        if (isNaN(idx) || idx < 0 || idx >= data.length) {
          setNotFound(true);
        } else {
          setBook(data[idx]);
          setRelated(
            data
              .map((b, i) => ({ book: b, idx: i }))
              .filter((x) => x.idx !== idx && x.book.category === data[idx].category)
              .slice(0, 4)
          );
        }
        setLoading(false);
      })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (notFound || !book) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <BookOpen size={48} className="text-muted-foreground opacity-30" />
        <p className="text-lg font-semibold text-muted-foreground">Book not found</p>
        <Button variant="outline" onClick={() => navigate("/")}>Back to Home</Button>
      </div>
    );
  }

  const bgClass = BOOK_BG[book.category] ?? "bg-muted";
  const readLink = book.languages?.[selectedLang] ?? book.link;

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back to Library</span>
            <span className="sm:hidden">Back</span>
          </button>
          <span className="text-border">|</span>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Library size={13} />
            <span>Free Library</span>
          </div>
          <div className="ml-auto">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">FREE</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial="hidden" animate="visible" variants={fadeIn}>
          {/* Main content card */}
          <div className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden mb-8">
            {/* Hero cover */}
            <div className={`relative w-full h-56 sm:h-72 ${bgClass} flex items-center justify-center overflow-hidden`}>
              {book.cover && !imgError ? (
                <img
                  src={book.cover}
                  alt={book.title}
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <BookMarked size={80} className="text-foreground/10" />
              )}
              {book.cover && !imgError && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              )}
              {/* Badges */}
              <div className="absolute top-4 left-4 flex gap-2 z-10">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold shadow ${CATEGORY_COLORS[book.category] ?? "bg-muted text-muted-foreground"}`}>
                  {book.category}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-primary text-primary-foreground shadow">
                  FREE
                </span>
              </div>
            </div>

            {/* Book info */}
            <div className="p-6 sm:p-8">
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
                {book.title}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-6">
                <User size={14} />
                <span className="text-sm font-medium">{book.author}</span>
                <span className="text-border mx-1">·</span>
                <Tag size={13} />
                <span className="text-sm">{book.category}</span>
              </div>

              {/* Description */}
              {book.description ? (
                <div className="mb-8">
                  <h2 className="text-base font-bold mb-3 flex items-center gap-2">
                    <BookOpen size={16} className="text-primary" />
                    About this book
                  </h2>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">
                    {book.description}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic mb-8">No description available.</p>
              )}

              {/* Language selector */}
              {book.languages && (
                <div className="mb-6 p-4 rounded-2xl bg-muted/40 border border-border">
                  <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                    Read in your language 选择语言
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {LANG_OPTIONS.map(({ key, flag, label }) => {
                      const hasLink = !!(book.languages?.[key]);
                      return (
                        <button
                          key={key}
                          onClick={() => hasLink && setSelectedLang(key)}
                          disabled={!hasLink}
                          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-150 ${
                            selectedLang === key && hasLink
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : hasLink
                              ? "bg-white text-foreground border-border hover:border-primary/50 hover:bg-primary/5"
                              : "bg-muted/30 text-muted-foreground/50 border-border/40 cursor-not-allowed"
                          }`}
                        >
                          <span className="text-base leading-none">{flag}</span>
                          <span>{label}</span>
                          {selectedLang === key && hasLink && (
                            <span className="text-[10px] opacity-80 font-normal">✓ selected</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {selectedLang !== "en" && book.languages?.[selectedLang] && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {selectedLang === "zh" ? "将在中文版本平台打开。" : "Akan dibuka dalam sumber bahasa Melayu."}
                    </p>
                  )}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  className="flex-1 gap-2"
                  size="lg"
                  onClick={() => window.open(readLink, "_blank", "noopener,noreferrer")}
                >
                  <BookOpen size={16} />
                  Read Now — It&apos;s Free
                  <ExternalLink size={14} className="opacity-70" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="sm:w-auto gap-2"
                  onClick={() => navigate("/")}
                >
                  <Library size={16} />
                  Back to Library
                </Button>
              </div>
            </div>
          </div>

          {/* Related books */}
          {related.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-4">More {book.category} books</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {related.map(({ book: rel, idx }) => (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -3 }}
                    onClick={() => { navigate(`/library/${idx}`); window.scrollTo(0, 0); }}
                    className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden cursor-pointer group"
                  >
                    <div className={`h-28 ${BOOK_BG[rel.category] ?? "bg-muted"} relative overflow-hidden flex items-center justify-center`}>
                      {rel.cover ? (
                        <img
                          src={rel.cover}
                          alt={rel.title}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                        />
                      ) : (
                        <BookMarked size={32} className="text-foreground/15" />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="font-semibold text-xs leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                        {rel.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{rel.author}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
