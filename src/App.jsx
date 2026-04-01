import React, { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import AdminLayout from '@/components/layout/AdminLayout'
import { useAuth } from '@/hooks/useAuth'
import useSettingsStore from '@/store/settingsStore'

// Pages
import Home from '@/pages/Home'
import AllTools from '@/pages/AllTools'
import Login from '@/pages/Login'

// Tool pages (existing 15)
import WordCounter from '@/pages/tools/WordCounter'
import CaseConverter from '@/pages/tools/CaseConverter'
import LoremIpsum from '@/pages/tools/LoremIpsum'
import RemoveDuplicateLines from '@/pages/tools/RemoveDuplicateLines'
import TextDiff from '@/pages/tools/TextDiff'
import JsonFormatter from '@/pages/tools/JsonFormatter'
import Base64Tool from '@/pages/tools/Base64Tool'
import UrlEncoder from '@/pages/tools/UrlEncoder'
import UuidGenerator from '@/pages/tools/UuidGenerator'
import HashGenerator from '@/pages/tools/HashGenerator'
import PasswordGenerator from '@/pages/tools/PasswordGenerator'
import QrCodeGenerator from '@/pages/tools/QrCodeGenerator'
import PercentageCalc from '@/pages/tools/PercentageCalc'
import GstCalculator from '@/pages/tools/GstCalculator'
import AgeCalculator from '@/pages/tools/AgeCalculator'

// India tools (lazy loaded)
const IfscCodeFinder = lazy(() => import('@/pages/tools/IfscCodeFinder'))
const PinCodeFinder = lazy(() => import('@/pages/tools/PinCodeFinder'))
const EmiCalculator = lazy(() => import('@/pages/tools/EmiCalculator'))
const SipCalculator = lazy(() => import('@/pages/tools/SipCalculator'))
const IncomeTaxCalculator = lazy(() => import('@/pages/tools/IncomeTaxCalculator'))
const GstNumberValidator = lazy(() => import('@/pages/tools/GstNumberValidator'))
const PanValidator = lazy(() => import('@/pages/tools/PanValidator'))
const FdCalculator = lazy(() => import('@/pages/tools/FdCalculator'))

// Text tools (lazy loaded)
const TextSorter = lazy(() => import('@/pages/tools/TextSorter'))
const FindAndReplace = lazy(() => import('@/pages/tools/FindAndReplace'))
const LineCounter = lazy(() => import('@/pages/tools/LineCounter'))
const CharacterCounter = lazy(() => import('@/pages/tools/CharacterCounter'))
const AddLineNumbers = lazy(() => import('@/pages/tools/AddLineNumbers'))
const TextRepeater = lazy(() => import('@/pages/tools/TextRepeater'))

// Developer tools (lazy loaded)
const JwtDecoder = lazy(() => import('@/pages/tools/JwtDecoder'))
const TimestampConverter = lazy(() => import('@/pages/tools/TimestampConverter'))
const CssMinifier = lazy(() => import('@/pages/tools/CssMinifier'))
const HtmlEncoder = lazy(() => import('@/pages/tools/HtmlEncoder'))
const NumberBaseConverter = lazy(() => import('@/pages/tools/NumberBaseConverter'))
const RegexTester = lazy(() => import('@/pages/tools/RegexTester'))

// Image tools (lazy loaded)
const ImageResizer = lazy(() => import('@/pages/tools/ImageResizer'))
const ImageCompressor = lazy(() => import('@/pages/tools/ImageCompressor'))
const PngToJpg = lazy(() => import('@/pages/tools/PngToJpg'))
const JpgToPng = lazy(() => import('@/pages/tools/JpgToPng'))
const ImageToBase64 = lazy(() => import('@/pages/tools/ImageToBase64'))

// Calculator tools (lazy loaded)
const BmiCalculator = lazy(() => import('@/pages/tools/BmiCalculator'))
const DiscountCalculator = lazy(() => import('@/pages/tools/DiscountCalculator'))
const TipCalculator = lazy(() => import('@/pages/tools/TipCalculator'))
const DateDifferenceCalculator = lazy(() => import('@/pages/tools/DateDifferenceCalculator'))
const UnitConverter = lazy(() => import('@/pages/tools/UnitConverter'))

// API / Live Data tools (lazy loaded)
const CurrencyConverter = lazy(() => import('@/pages/tools/CurrencyConverter'))
const WeatherChecker = lazy(() => import('@/pages/tools/WeatherChecker'))
const CryptoPriceTracker = lazy(() => import('@/pages/tools/CryptoPriceTracker'))
const AirQualityChecker = lazy(() => import('@/pages/tools/AirQualityChecker'))
const IpAddressLookup = lazy(() => import('@/pages/tools/IpAddressLookup'))
const EarthquakeMonitor = lazy(() => import('@/pages/tools/EarthquakeMonitor'))
const WordDefinition = lazy(() => import('@/pages/tools/WordDefinition'))
const CountryInfoFinder = lazy(() => import('@/pages/tools/CountryInfoFinder'))
const HolidayFinder = lazy(() => import('@/pages/tools/HolidayFinder'))
const WikipediaSummary = lazy(() => import('@/pages/tools/WikipediaSummary'))
const BookSearch = lazy(() => import('@/pages/tools/BookSearch'))
const MealRecipeFinder = lazy(() => import('@/pages/tools/MealRecipeFinder'))
const CocktailFinder = lazy(() => import('@/pages/tools/CocktailFinder'))
const PokemonLookup = lazy(() => import('@/pages/tools/PokemonLookup'))
const TimezoneConverter = lazy(() => import('@/pages/tools/TimezoneConverter'))
const SunriseSunset = lazy(() => import('@/pages/tools/SunriseSunset'))
const IssTracker = lazy(() => import('@/pages/tools/IssTracker'))
const TriviaQuiz = lazy(() => import('@/pages/tools/TriviaQuiz'))
const RandomQuoteGenerator = lazy(() => import('@/pages/tools/RandomQuoteGenerator'))
const JokeGenerator = lazy(() => import('@/pages/tools/JokeGenerator'))
const AdviceGenerator = lazy(() => import('@/pages/tools/AdviceGenerator'))
const NameAgeGuesser = lazy(() => import('@/pages/tools/NameAgeGuesser'))
const NameNationalityGuesser = lazy(() => import('@/pages/tools/NameNationalityGuesser'))
const GenderGuesser = lazy(() => import('@/pages/tools/GenderGuesser'))
const NumberFacts = lazy(() => import('@/pages/tools/NumberFacts'))
const RandomUserGenerator = lazy(() => import('@/pages/tools/RandomUserGenerator'))
const ColorNameFinder = lazy(() => import('@/pages/tools/ColorNameFinder'))
const HttpStatusTester = lazy(() => import('@/pages/tools/HttpStatusTester'))
const QrScanner = lazy(() => import('@/pages/tools/QrScanner'))
const UniversitySearch = lazy(() => import('@/pages/tools/UniversitySearch'))
const FoodProductInfo = lazy(() => import('@/pages/tools/FoodProductInfo'))
const CarbonEstimator = lazy(() => import('@/pages/tools/CarbonEstimator'))
const BitcoinPrice = lazy(() => import('@/pages/tools/BitcoinPrice'))
const LoremPicsum = lazy(() => import('@/pages/tools/LoremPicsum'))
const PlaceholderImage = lazy(() => import('@/pages/tools/PlaceholderImage'))
const NasaApod = lazy(() => import('@/pages/tools/NasaApod'))
const ActivityPicker = lazy(() => import('@/pages/tools/ActivityPicker'))
const DnsLookup = lazy(() => import('@/pages/tools/DnsLookup'))

// ── Phase 4 Tools (30) ───────────────────────────────────────────
const ReadabilityScore = lazy(() => import('@/pages/tools/ReadabilityScore'))
const FancyTextGenerator = lazy(() => import('@/pages/tools/FancyTextGenerator'))
const TextToSpeech = lazy(() => import('@/pages/tools/TextToSpeech'))
const SpeechToText = lazy(() => import('@/pages/tools/SpeechToText'))
const PalindromeAnagramChecker = lazy(() => import('@/pages/tools/PalindromeAnagramChecker'))
const MorseCodeConverter = lazy(() => import('@/pages/tools/MorseCodeConverter'))
const AsciiArtGenerator = lazy(() => import('@/pages/tools/AsciiArtGenerator'))
const TypingSpeedTest = lazy(() => import('@/pages/tools/TypingSpeedTest'))
const JsonCsvConverter = lazy(() => import('@/pages/tools/JsonCsvConverter'))
const CronExpressionBuilder = lazy(() => import('@/pages/tools/CronExpressionBuilder'))
const CssUnitConverter = lazy(() => import('@/pages/tools/CssUnitConverter'))
const CodeDiffViewer = lazy(() => import('@/pages/tools/CodeDiffViewer'))
const HtmlMarkdownConverter = lazy(() => import('@/pages/tools/HtmlMarkdownConverter'))
const SqlFormatter = lazy(() => import('@/pages/tools/SqlFormatter'))
const JsonPathTester = lazy(() => import('@/pages/tools/JsonPathTester'))
const CtcToInhandCalculator = lazy(() => import('@/pages/tools/CtcToInhandCalculator'))
const PpfCalculator = lazy(() => import('@/pages/tools/PpfCalculator'))
const NpsCalculator = lazy(() => import('@/pages/tools/NpsCalculator'))
const LoanEligibilityCalculator = lazy(() => import('@/pages/tools/LoanEligibilityCalculator'))
const GratuityCalculator = lazy(() => import('@/pages/tools/GratuityCalculator'))
const HraExemptionCalculator = lazy(() => import('@/pages/tools/HraExemptionCalculator'))
const MutualFundCagrCalculator = lazy(() => import('@/pages/tools/MutualFundCagrCalculator'))
const PasswordStrengthChecker = lazy(() => import('@/pages/tools/PasswordStrengthChecker'))
const BinaryTextConverter = lazy(() => import('@/pages/tools/BinaryTextConverter'))
const RomanNumeralConverter = lazy(() => import('@/pages/tools/RomanNumeralConverter'))
const NumberToWords = lazy(() => import('@/pages/tools/NumberToWords'))
const ColorPaletteGenerator = lazy(() => import('@/pages/tools/ColorPaletteGenerator'))
const PomodoroTimer = lazy(() => import('@/pages/tools/PomodoroTimer'))
const TextSummarizer = lazy(() => import('@/pages/tools/TextSummarizer'))
const SlugGenerator = lazy(() => import('@/pages/tools/SlugGenerator'))
const GradientGenerator = lazy(() => import('@/pages/tools/GradientGenerator'))
const MockDataGenerator = lazy(() => import('@/pages/tools/MockDataGenerator'))
const FontPairingTool = lazy(() => import('@/pages/tools/FontPairingTool'))
const InvoiceGenerator = lazy(() => import('@/pages/tools/InvoiceGenerator'))

// ── V2 Tools ─────────────────────────────────────────────────────
const FireCalculator = lazy(() => import('@/pages/tools/FireCalculator'))
const FreelanceRateCalculator = lazy(() => import('@/pages/tools/FreelanceRateCalculator'))
const DecisionMaker = lazy(() => import('@/pages/tools/DecisionMaker'))
const GitCommitGenerator = lazy(() => import('@/pages/tools/GitCommitGenerator'))
const ChangelogGenerator = lazy(() => import('@/pages/tools/ChangelogGenerator'))
const CssGradientGenerator = lazy(() => import('@/pages/tools/CssGradientGenerator'))
const HabitTracker = lazy(() => import('@/pages/tools/HabitTracker'))
const BudgetPlanner = lazy(() => import('@/pages/tools/BudgetPlanner'))
const ReadingTracker = lazy(() => import('@/pages/tools/ReadingTracker'))
const EmailSignatureGenerator = lazy(() => import('@/pages/tools/EmailSignatureGenerator'))
const PrivacyPolicyGenerator = lazy(() => import('@/pages/tools/PrivacyPolicyGenerator'))
const DigitalBusinessCard = lazy(() => import('@/pages/tools/DigitalBusinessCard'))
const ResumeBuilder = lazy(() => import('@/pages/tools/ResumeBuilder'))
const CycleTracker = lazy(() => import('@/pages/tools/CycleTracker'))
const SocialCardGenerator = lazy(() => import('@/pages/tools/SocialCardGenerator'))
const SchemaDesigner = lazy(() => import('@/pages/tools/SchemaDesigner'))
const CoverLetterGenerator = lazy(() => import('@/pages/tools/CoverLetterGenerator'))
const BillSplitter = lazy(() => import('@/pages/tools/BillSplitter'))
const MarkdownEditor = lazy(() => import('@/pages/tools/MarkdownEditor'))
const ColorContrastChecker = lazy(() => import('@/pages/tools/ColorContrastChecker'))
const MeetingCostCalculator = lazy(() => import('@/pages/tools/MeetingCostCalculator'))
const JsonSchemaValidator = lazy(() => import('@/pages/tools/JsonSchemaValidator'))

// User pages
import Dashboard from '@/pages/Dashboard'

// Public pages
import Blog from '@/pages/Blog'
import BlogPost from '@/pages/BlogPost'
import About from '@/pages/About'
import Pricing from '@/pages/Pricing'
import Contact from '@/pages/Contact'
import VerifyEmail from '@/pages/VerifyEmail'
import PrivacyPolicy from '@/pages/PrivacyPolicy'
import TermsOfService from '@/pages/TermsOfService'
import RefundPolicy from '@/pages/RefundPolicy'

// Admin pages
import AdminDashboard from '@/pages/admin/Dashboard'
import AdminSettings from '@/pages/admin/Settings'
import AdminUsers from '@/pages/admin/Users'
import AdminToolStats from '@/pages/admin/ToolStats'
import AdminBlog from '@/pages/admin/Blog'
import AdminPlans from '@/pages/admin/Plans'
import AdminWaitlist from '@/pages/admin/Waitlist'

function ToolFallback() {
  return <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-3)' }}>Loading…</div>
}

function AppInner() {
  useAuth() // Bootstraps auth + usage on load
  const { faviconUrl } = useSettingsStore()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  // Dynamically update favicon when settings load
  useEffect(() => {
    if (!faviconUrl) return
    let link = document.querySelector("link[rel='icon']")
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = faviconUrl
  }, [faviconUrl])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools" element={<AllTools />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />

          {/* Tool routes */}
          <Route path="/tools/word-counter" element={<WordCounter />} />
          <Route path="/tools/case-converter" element={<CaseConverter />} />
          <Route path="/tools/lorem-ipsum-generator" element={<LoremIpsum />} />
          <Route path="/tools/remove-duplicate-lines" element={<RemoveDuplicateLines />} />
          <Route path="/tools/text-diff-checker" element={<TextDiff />} />
          <Route path="/tools/json-formatter" element={<JsonFormatter />} />
          <Route path="/tools/base64-encoder-decoder" element={<Base64Tool />} />
          <Route path="/tools/url-encoder-decoder" element={<UrlEncoder />} />
          <Route path="/tools/uuid-generator" element={<UuidGenerator />} />
          <Route path="/tools/hash-generator" element={<HashGenerator />} />
          <Route path="/tools/password-generator" element={<PasswordGenerator />} />
          <Route path="/tools/qr-code-generator" element={<QrCodeGenerator />} />
          <Route path="/tools/percentage-calculator" element={<PercentageCalc />} />
          <Route path="/tools/gst-calculator" element={<GstCalculator />} />
          <Route path="/tools/age-calculator" element={<AgeCalculator />} />

          {/* India tools */}
          <Route path="/tools/ifsc-code-finder" element={<Suspense fallback={<ToolFallback />}><IfscCodeFinder /></Suspense>} />
          <Route path="/tools/pin-code-finder" element={<Suspense fallback={<ToolFallback />}><PinCodeFinder /></Suspense>} />
          <Route path="/tools/emi-calculator" element={<Suspense fallback={<ToolFallback />}><EmiCalculator /></Suspense>} />
          <Route path="/tools/sip-calculator" element={<Suspense fallback={<ToolFallback />}><SipCalculator /></Suspense>} />
          <Route path="/tools/income-tax-calculator" element={<Suspense fallback={<ToolFallback />}><IncomeTaxCalculator /></Suspense>} />
          <Route path="/tools/gst-number-validator" element={<Suspense fallback={<ToolFallback />}><GstNumberValidator /></Suspense>} />
          <Route path="/tools/pan-validator" element={<Suspense fallback={<ToolFallback />}><PanValidator /></Suspense>} />
          <Route path="/tools/fd-calculator" element={<Suspense fallback={<ToolFallback />}><FdCalculator /></Suspense>} />

          {/* Text tools */}
          <Route path="/tools/text-sorter" element={<Suspense fallback={<ToolFallback />}><TextSorter /></Suspense>} />
          <Route path="/tools/find-and-replace" element={<Suspense fallback={<ToolFallback />}><FindAndReplace /></Suspense>} />
          <Route path="/tools/line-counter" element={<Suspense fallback={<ToolFallback />}><LineCounter /></Suspense>} />
          <Route path="/tools/character-counter" element={<Suspense fallback={<ToolFallback />}><CharacterCounter /></Suspense>} />
          <Route path="/tools/add-line-numbers" element={<Suspense fallback={<ToolFallback />}><AddLineNumbers /></Suspense>} />
          <Route path="/tools/text-repeater" element={<Suspense fallback={<ToolFallback />}><TextRepeater /></Suspense>} />

          {/* Developer tools */}
          <Route path="/tools/jwt-decoder" element={<Suspense fallback={<ToolFallback />}><JwtDecoder /></Suspense>} />
          <Route path="/tools/timestamp-converter" element={<Suspense fallback={<ToolFallback />}><TimestampConverter /></Suspense>} />
          <Route path="/tools/css-minifier" element={<Suspense fallback={<ToolFallback />}><CssMinifier /></Suspense>} />
          <Route path="/tools/html-encoder" element={<Suspense fallback={<ToolFallback />}><HtmlEncoder /></Suspense>} />
          <Route path="/tools/number-base-converter" element={<Suspense fallback={<ToolFallback />}><NumberBaseConverter /></Suspense>} />
          <Route path="/tools/regex-tester" element={<Suspense fallback={<ToolFallback />}><RegexTester /></Suspense>} />

          {/* Image tools */}
          <Route path="/tools/image-resizer" element={<Suspense fallback={<ToolFallback />}><ImageResizer /></Suspense>} />
          <Route path="/tools/image-compressor" element={<Suspense fallback={<ToolFallback />}><ImageCompressor /></Suspense>} />
          <Route path="/tools/png-to-jpg" element={<Suspense fallback={<ToolFallback />}><PngToJpg /></Suspense>} />
          <Route path="/tools/jpg-to-png" element={<Suspense fallback={<ToolFallback />}><JpgToPng /></Suspense>} />
          <Route path="/tools/image-to-base64" element={<Suspense fallback={<ToolFallback />}><ImageToBase64 /></Suspense>} />

          {/* Calculator tools */}
          <Route path="/tools/bmi-calculator" element={<Suspense fallback={<ToolFallback />}><BmiCalculator /></Suspense>} />
          <Route path="/tools/discount-calculator" element={<Suspense fallback={<ToolFallback />}><DiscountCalculator /></Suspense>} />
          <Route path="/tools/tip-calculator" element={<Suspense fallback={<ToolFallback />}><TipCalculator /></Suspense>} />
          <Route path="/tools/date-difference-calculator" element={<Suspense fallback={<ToolFallback />}><DateDifferenceCalculator /></Suspense>} />
          <Route path="/tools/unit-converter" element={<Suspense fallback={<ToolFallback />}><UnitConverter /></Suspense>} />

          {/* API / Live Data tools */}
          <Route path="/tools/currency-converter" element={<Suspense fallback={<ToolFallback />}><CurrencyConverter /></Suspense>} />
          <Route path="/tools/weather-checker" element={<Suspense fallback={<ToolFallback />}><WeatherChecker /></Suspense>} />
          <Route path="/tools/crypto-price-tracker" element={<Suspense fallback={<ToolFallback />}><CryptoPriceTracker /></Suspense>} />
          <Route path="/tools/air-quality-checker" element={<Suspense fallback={<ToolFallback />}><AirQualityChecker /></Suspense>} />
          <Route path="/tools/ip-address-lookup" element={<Suspense fallback={<ToolFallback />}><IpAddressLookup /></Suspense>} />
          <Route path="/tools/earthquake-monitor" element={<Suspense fallback={<ToolFallback />}><EarthquakeMonitor /></Suspense>} />
          <Route path="/tools/word-definition" element={<Suspense fallback={<ToolFallback />}><WordDefinition /></Suspense>} />
          <Route path="/tools/country-info-finder" element={<Suspense fallback={<ToolFallback />}><CountryInfoFinder /></Suspense>} />
          <Route path="/tools/holiday-finder" element={<Suspense fallback={<ToolFallback />}><HolidayFinder /></Suspense>} />
          <Route path="/tools/wikipedia-summary" element={<Suspense fallback={<ToolFallback />}><WikipediaSummary /></Suspense>} />
          <Route path="/tools/book-search" element={<Suspense fallback={<ToolFallback />}><BookSearch /></Suspense>} />
          <Route path="/tools/meal-recipe-finder" element={<Suspense fallback={<ToolFallback />}><MealRecipeFinder /></Suspense>} />
          <Route path="/tools/cocktail-finder" element={<Suspense fallback={<ToolFallback />}><CocktailFinder /></Suspense>} />
          <Route path="/tools/pokemon-lookup" element={<Suspense fallback={<ToolFallback />}><PokemonLookup /></Suspense>} />
          <Route path="/tools/timezone-converter" element={<Suspense fallback={<ToolFallback />}><TimezoneConverter /></Suspense>} />
          <Route path="/tools/sunrise-sunset" element={<Suspense fallback={<ToolFallback />}><SunriseSunset /></Suspense>} />
          <Route path="/tools/iss-tracker" element={<Suspense fallback={<ToolFallback />}><IssTracker /></Suspense>} />
          <Route path="/tools/trivia-quiz" element={<Suspense fallback={<ToolFallback />}><TriviaQuiz /></Suspense>} />
          <Route path="/tools/random-quote-generator" element={<Suspense fallback={<ToolFallback />}><RandomQuoteGenerator /></Suspense>} />
          <Route path="/tools/joke-generator" element={<Suspense fallback={<ToolFallback />}><JokeGenerator /></Suspense>} />
          <Route path="/tools/advice-generator" element={<Suspense fallback={<ToolFallback />}><AdviceGenerator /></Suspense>} />
          <Route path="/tools/name-age-guesser" element={<Suspense fallback={<ToolFallback />}><NameAgeGuesser /></Suspense>} />
          <Route path="/tools/name-nationality-guesser" element={<Suspense fallback={<ToolFallback />}><NameNationalityGuesser /></Suspense>} />
          <Route path="/tools/gender-guesser" element={<Suspense fallback={<ToolFallback />}><GenderGuesser /></Suspense>} />
          <Route path="/tools/number-facts" element={<Suspense fallback={<ToolFallback />}><NumberFacts /></Suspense>} />
          <Route path="/tools/random-user-generator" element={<Suspense fallback={<ToolFallback />}><RandomUserGenerator /></Suspense>} />
          <Route path="/tools/color-name-finder" element={<Suspense fallback={<ToolFallback />}><ColorNameFinder /></Suspense>} />
          <Route path="/tools/http-status-tester" element={<Suspense fallback={<ToolFallback />}><HttpStatusTester /></Suspense>} />
          <Route path="/tools/qr-scanner" element={<Suspense fallback={<ToolFallback />}><QrScanner /></Suspense>} />
          <Route path="/tools/university-search" element={<Suspense fallback={<ToolFallback />}><UniversitySearch /></Suspense>} />
          <Route path="/tools/food-product-info" element={<Suspense fallback={<ToolFallback />}><FoodProductInfo /></Suspense>} />
          <Route path="/tools/carbon-estimator" element={<Suspense fallback={<ToolFallback />}><CarbonEstimator /></Suspense>} />
          <Route path="/tools/bitcoin-price" element={<Suspense fallback={<ToolFallback />}><BitcoinPrice /></Suspense>} />
          <Route path="/tools/lorem-picsum" element={<Suspense fallback={<ToolFallback />}><LoremPicsum /></Suspense>} />
          <Route path="/tools/placeholder-image" element={<Suspense fallback={<ToolFallback />}><PlaceholderImage /></Suspense>} />
          <Route path="/tools/nasa-apod" element={<Suspense fallback={<ToolFallback />}><NasaApod /></Suspense>} />
          <Route path="/tools/activity-picker" element={<Suspense fallback={<ToolFallback />}><ActivityPicker /></Suspense>} />
          <Route path="/tools/dns-lookup" element={<Suspense fallback={<ToolFallback />}><DnsLookup /></Suspense>} />

          {/* ── Phase 4 Routes (30) ── */}
          <Route path="/tools/readability-score" element={<Suspense fallback={<ToolFallback />}><ReadabilityScore /></Suspense>} />
          <Route path="/tools/fancy-text-generator" element={<Suspense fallback={<ToolFallback />}><FancyTextGenerator /></Suspense>} />
          <Route path="/tools/text-to-speech" element={<Suspense fallback={<ToolFallback />}><TextToSpeech /></Suspense>} />
          <Route path="/tools/speech-to-text" element={<Suspense fallback={<ToolFallback />}><SpeechToText /></Suspense>} />
          <Route path="/tools/palindrome-anagram-checker" element={<Suspense fallback={<ToolFallback />}><PalindromeAnagramChecker /></Suspense>} />
          <Route path="/tools/morse-code-converter" element={<Suspense fallback={<ToolFallback />}><MorseCodeConverter /></Suspense>} />
          <Route path="/tools/ascii-art-generator" element={<Suspense fallback={<ToolFallback />}><AsciiArtGenerator /></Suspense>} />
          <Route path="/tools/typing-speed-test" element={<Suspense fallback={<ToolFallback />}><TypingSpeedTest /></Suspense>} />
          <Route path="/tools/json-csv-converter" element={<Suspense fallback={<ToolFallback />}><JsonCsvConverter /></Suspense>} />
          <Route path="/tools/cron-expression-builder" element={<Suspense fallback={<ToolFallback />}><CronExpressionBuilder /></Suspense>} />
          <Route path="/tools/css-unit-converter" element={<Suspense fallback={<ToolFallback />}><CssUnitConverter /></Suspense>} />
          <Route path="/tools/code-diff-viewer" element={<Suspense fallback={<ToolFallback />}><CodeDiffViewer /></Suspense>} />
          <Route path="/tools/html-markdown-converter" element={<Suspense fallback={<ToolFallback />}><HtmlMarkdownConverter /></Suspense>} />
          <Route path="/tools/sql-formatter" element={<Suspense fallback={<ToolFallback />}><SqlFormatter /></Suspense>} />
          <Route path="/tools/json-path-tester" element={<Suspense fallback={<ToolFallback />}><JsonPathTester /></Suspense>} />
          <Route path="/tools/ctc-to-inhand-calculator" element={<Suspense fallback={<ToolFallback />}><CtcToInhandCalculator /></Suspense>} />
          <Route path="/tools/ppf-calculator" element={<Suspense fallback={<ToolFallback />}><PpfCalculator /></Suspense>} />
          <Route path="/tools/nps-calculator" element={<Suspense fallback={<ToolFallback />}><NpsCalculator /></Suspense>} />
          <Route path="/tools/loan-eligibility-calculator" element={<Suspense fallback={<ToolFallback />}><LoanEligibilityCalculator /></Suspense>} />
          <Route path="/tools/gratuity-calculator" element={<Suspense fallback={<ToolFallback />}><GratuityCalculator /></Suspense>} />
          <Route path="/tools/hra-exemption-calculator" element={<Suspense fallback={<ToolFallback />}><HraExemptionCalculator /></Suspense>} />
          <Route path="/tools/mutual-fund-cagr-calculator" element={<Suspense fallback={<ToolFallback />}><MutualFundCagrCalculator /></Suspense>} />
          <Route path="/tools/password-strength-checker" element={<Suspense fallback={<ToolFallback />}><PasswordStrengthChecker /></Suspense>} />
          <Route path="/tools/binary-text-converter" element={<Suspense fallback={<ToolFallback />}><BinaryTextConverter /></Suspense>} />
          <Route path="/tools/roman-numeral-converter" element={<Suspense fallback={<ToolFallback />}><RomanNumeralConverter /></Suspense>} />
          <Route path="/tools/number-to-words" element={<Suspense fallback={<ToolFallback />}><NumberToWords /></Suspense>} />
          <Route path="/tools/color-palette-generator" element={<Suspense fallback={<ToolFallback />}><ColorPaletteGenerator /></Suspense>} />
          <Route path="/tools/pomodoro-timer" element={<Suspense fallback={<ToolFallback />}><PomodoroTimer /></Suspense>} />
          <Route path="/tools/text-summarizer" element={<Suspense fallback={<ToolFallback />}><TextSummarizer /></Suspense>} />
          <Route path="/tools/slug-generator" element={<Suspense fallback={<ToolFallback />}><SlugGenerator /></Suspense>} />
          <Route path="/tools/gradient-generator" element={<Suspense fallback={<ToolFallback />}><GradientGenerator /></Suspense>} />
          <Route path="/tools/mock-data-generator" element={<Suspense fallback={<ToolFallback />}><MockDataGenerator /></Suspense>} />
          <Route path="/tools/font-pairing" element={<Suspense fallback={<ToolFallback />}><FontPairingTool /></Suspense>} />
          <Route path="/tools/invoice-generator" element={<Suspense fallback={<ToolFallback />}><InvoiceGenerator /></Suspense>} />

          {/* ── V2 Routes ── */}
          <Route path="/tools/fire-calculator" element={<Suspense fallback={<ToolFallback />}><FireCalculator /></Suspense>} />
          <Route path="/tools/freelance-rate-calculator" element={<Suspense fallback={<ToolFallback />}><FreelanceRateCalculator /></Suspense>} />
          <Route path="/tools/decision-maker" element={<Suspense fallback={<ToolFallback />}><DecisionMaker /></Suspense>} />
          <Route path="/tools/git-commit-generator" element={<Suspense fallback={<ToolFallback />}><GitCommitGenerator /></Suspense>} />
          <Route path="/tools/changelog-generator" element={<Suspense fallback={<ToolFallback />}><ChangelogGenerator /></Suspense>} />
          <Route path="/tools/css-gradient-generator" element={<Suspense fallback={<ToolFallback />}><CssGradientGenerator /></Suspense>} />
          <Route path="/tools/habit-tracker" element={<Suspense fallback={<ToolFallback />}><HabitTracker /></Suspense>} />
          <Route path="/tools/budget-planner" element={<Suspense fallback={<ToolFallback />}><BudgetPlanner /></Suspense>} />
          <Route path="/tools/reading-tracker" element={<Suspense fallback={<ToolFallback />}><ReadingTracker /></Suspense>} />
          <Route path="/tools/email-signature-generator" element={<Suspense fallback={<ToolFallback />}><EmailSignatureGenerator /></Suspense>} />
          <Route path="/tools/privacy-policy-generator" element={<Suspense fallback={<ToolFallback />}><PrivacyPolicyGenerator /></Suspense>} />
          <Route path="/tools/digital-business-card" element={<Suspense fallback={<ToolFallback />}><DigitalBusinessCard /></Suspense>} />
          <Route path="/tools/resume-builder" element={<Suspense fallback={<ToolFallback />}><ResumeBuilder /></Suspense>} />
          <Route path="/tools/cycle-tracker" element={<Suspense fallback={<ToolFallback />}><CycleTracker /></Suspense>} />
          <Route path="/tools/social-card-generator" element={<Suspense fallback={<ToolFallback />}><SocialCardGenerator /></Suspense>} />
          <Route path="/tools/schema-designer" element={<Suspense fallback={<ToolFallback />}><SchemaDesigner /></Suspense>} />
          <Route path="/tools/cover-letter-generator" element={<Suspense fallback={<ToolFallback />}><CoverLetterGenerator /></Suspense>} />
          <Route path="/tools/bill-splitter" element={<Suspense fallback={<ToolFallback />}><BillSplitter /></Suspense>} />
          <Route path="/tools/markdown-editor" element={<Suspense fallback={<ToolFallback />}><MarkdownEditor /></Suspense>} />
          <Route path="/tools/color-contrast-checker" element={<Suspense fallback={<ToolFallback />}><ColorContrastChecker /></Suspense>} />
          <Route path="/tools/meeting-cost-calculator" element={<Suspense fallback={<ToolFallback />}><MeetingCostCalculator /></Suspense>} />
          <Route path="/tools/json-schema-validator" element={<Suspense fallback={<ToolFallback />}><JsonSchemaValidator /></Suspense>} />

          {/* Admin routes */}
          <Route path="/admin" element={
            <AdminLayout><AdminDashboard /></AdminLayout>
          } />
          <Route path="/admin/tool-stats" element={
            <AdminLayout><AdminToolStats /></AdminLayout>
          } />
          <Route path="/admin/users" element={
            <AdminLayout><AdminUsers /></AdminLayout>
          } />
          <Route path="/admin/blog" element={
            <AdminLayout><AdminBlog /></AdminLayout>
          } />
          <Route path="/admin/plans" element={
            <AdminLayout><AdminPlans /></AdminLayout>
          } />
          <Route path="/admin/waitlist" element={
            <AdminLayout><AdminWaitlist /></AdminLayout>
          } />
          <Route path="/admin/settings" element={
            <AdminLayout><AdminSettings /></AdminLayout>
          } />
        </Routes>
      </div>
      {!isAdmin && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <AppInner />
    </HelmetProvider>
  )
}
