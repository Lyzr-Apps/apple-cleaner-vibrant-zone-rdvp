'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { HiHome, HiClock, HiCog, HiPhoto, HiVideoCamera, HiArrowTrendingDown, HiChevronDown, HiChevronUp, HiCheckCircle, HiXMark, HiArrowPath, HiMagnifyingGlass, HiTrash, HiDocumentDuplicate, HiAdjustmentsHorizontal, HiCloud, HiBell, HiCalendar, HiFolder, HiArrowDown, HiChartBar, HiExclamationTriangle, HiInformationCircle, HiLightBulb, HiShieldCheck, HiDevicePhoneMobile } from 'react-icons/hi2'

// ============================================================
// CONSTANTS
// ============================================================
const MEDIA_ANALYSIS_AGENT_ID = '699aa72c07441b9b9ccdfd4a'
const SAVINGS_REPORT_AGENT_ID = '699aa72d475732710b060bdc'

// ============================================================
// TYPES
// ============================================================
interface FileInfo {
  file_name: string
  file_type: string
  current_size: string
  projected_size: string
  savings: string
  quality_setting: string
}

interface Category {
  category_name: string
  file_count: number
  current_size: string
  estimated_savings: string
  recommended_quality: string
  priority: string
  files: FileInfo[]
}

interface MediaAnalysisResult {
  total_recoverable_space: string
  total_files_analyzed: number
  categories: Category[]
  optimization_tips: string[]
}

interface BreakdownItem {
  category: string
  files_compressed: number
  space_saved: string
  before_size: string
  after_size: string
}

interface TopSaving {
  file_name: string
  saved: string
  before: string
  after: string
}

interface FurtherTip {
  tip_title: string
  tip_description: string
  potential_savings: string
}

interface SavingsReportResult {
  summary_headline: string
  total_space_saved: string
  total_files_compressed: number
  average_compression_ratio: string
  breakdown: BreakdownItem[]
  top_savings: TopSaving[]
  quality_assessment: string
  further_tips: FurtherTip[]
}

interface HistoryEntry {
  id: string
  date: string
  fileCount: number
  spaceSaved: string
  compressionRatio: string
  categories: string[]
}

type ScreenType = 'home' | 'scanning' | 'scan-results' | 'compressing' | 'complete' | 'history' | 'settings'
type TabType = 'home' | 'history' | 'settings'

// ============================================================
// SAMPLE DATA
// ============================================================
const SAMPLE_ANALYSIS: MediaAnalysisResult = {
  total_recoverable_space: '3.2 GB',
  total_files_analyzed: 3426,
  categories: [
    {
      category_name: '4K Videos',
      file_count: 8,
      current_size: '9.8 GB',
      estimated_savings: '1.8 GB',
      recommended_quality: '75%',
      priority: 'high',
      files: [
        { file_name: 'vacation_4k_video.mov', file_type: 'video', current_size: '2.1 GB', projected_size: '1.47 GB', savings: '630 MB', quality_setting: '75' },
        { file_name: 'birthday_party.mp4', file_type: 'video', current_size: '1.8 GB', projected_size: '1.26 GB', savings: '540 MB', quality_setting: '75' },
        { file_name: 'concert_recording.mov', file_type: 'video', current_size: '1.5 GB', projected_size: '1.05 GB', savings: '450 MB', quality_setting: '75' },
      ]
    },
    {
      category_name: 'HEIC Photos',
      file_count: 1890,
      current_size: '6.0 GB',
      estimated_savings: '720 MB',
      recommended_quality: '85%',
      priority: 'medium',
      files: [
        { file_name: 'IMG_2847.HEIC', file_type: 'photo', current_size: '3.2 MB', projected_size: '2.7 MB', savings: '0.5 MB', quality_setting: '85' },
        { file_name: 'IMG_2846.HEIC', file_type: 'photo', current_size: '3.4 MB', projected_size: '2.9 MB', savings: '0.5 MB', quality_setting: '85' },
      ]
    },
    {
      category_name: 'Screenshots',
      file_count: 423,
      current_size: '1.8 GB',
      estimated_savings: '540 MB',
      recommended_quality: '70%',
      priority: 'medium',
      files: [
        { file_name: 'Screenshot_2024-01-15.png', file_type: 'screenshot', current_size: '4.2 MB', projected_size: '2.5 MB', savings: '1.7 MB', quality_setting: '70' },
        { file_name: 'Screenshot_2024-02-08.png', file_type: 'screenshot', current_size: '3.8 MB', projected_size: '2.3 MB', savings: '1.5 MB', quality_setting: '70' },
      ]
    },
    {
      category_name: 'Duplicates',
      file_count: 47,
      current_size: '380 MB',
      estimated_savings: '380 MB',
      recommended_quality: 'Remove',
      priority: 'high',
      files: [
        { file_name: 'IMG_1024_copy.HEIC', file_type: 'photo', current_size: '3.1 MB', projected_size: '0 MB', savings: '3.1 MB', quality_setting: '0' },
        { file_name: 'IMG_1025_copy.HEIC', file_type: 'photo', current_size: '2.9 MB', projected_size: '0 MB', savings: '2.9 MB', quality_setting: '0' },
      ]
    },
  ],
  optimization_tips: [
    'Enable iCloud Photo Library optimization to offload originals',
    'Convert JPEG photos to HEIC for 40-50% smaller file sizes',
    'Remove burst photo duplicates to save an estimated 200 MB',
    'Consider trimming long video recordings to essential moments',
  ]
}

const SAMPLE_REPORT: SavingsReportResult = {
  summary_headline: 'You saved 3.2 GB of storage!',
  total_space_saved: '3.2 GB',
  total_files_compressed: 2368,
  average_compression_ratio: '38%',
  breakdown: [
    { category: '4K Videos', files_compressed: 8, space_saved: '1.8 GB', before_size: '9.8 GB', after_size: '8.0 GB' },
    { category: 'HEIC Photos', files_compressed: 1890, space_saved: '720 MB', before_size: '6.0 GB', after_size: '5.28 GB' },
    { category: 'Screenshots', files_compressed: 423, space_saved: '540 MB', before_size: '1.8 GB', after_size: '1.26 GB' },
    { category: 'Duplicates', files_compressed: 47, space_saved: '380 MB', before_size: '380 MB', after_size: '0 MB' },
  ],
  top_savings: [
    { file_name: 'vacation_4k_video.mov', saved: '630 MB', before: '2.1 GB', after: '1.47 GB' },
    { file_name: 'birthday_party.mp4', saved: '540 MB', before: '1.8 GB', after: '1.26 GB' },
    { file_name: 'concert_recording.mov', saved: '450 MB', before: '1.5 GB', after: '1.05 GB' },
  ],
  quality_assessment: 'Visual quality has been preserved at an excellent level across all compressed files. Video files maintain their original resolution with minimal perceivable quality loss. Photos retain full detail for viewing and sharing purposes.',
  further_tips: [
    { tip_title: 'iCloud Optimization', tip_description: 'Enable Optimize iPhone Storage to automatically offload full-resolution photos to iCloud while keeping thumbnails on device.', potential_savings: '8-12 GB' },
    { tip_title: 'Smart Album Cleanup', tip_description: 'Review your Recently Deleted album and empty it to immediately reclaim space from previously removed files.', potential_savings: '500 MB - 2 GB' },
    { tip_title: 'Burst Photo Trimming', tip_description: 'Select only the best shot from burst sequences and delete the rest to remove redundant frames.', potential_savings: '200-400 MB' },
  ]
}

const INITIAL_HISTORY: HistoryEntry[] = [
  { id: 'h1', date: '2024-12-15', fileCount: 1245, spaceSaved: '2.1 GB', compressionRatio: '35%', categories: ['Videos', 'Photos'] },
  { id: 'h2', date: '2024-11-28', fileCount: 867, spaceSaved: '1.4 GB', compressionRatio: '28%', categories: ['Screenshots', 'Duplicates'] },
  { id: 'h3', date: '2024-10-10', fileCount: 2103, spaceSaved: '3.8 GB', compressionRatio: '42%', categories: ['Videos', 'Photos', 'Screenshots'] },
]

// ============================================================
// HELPER FUNCTIONS
// ============================================================
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getFileIcon(type: string) {
  const t = (type ?? '').toLowerCase()
  if (t.includes('video') || t.includes('mov') || t.includes('mp4')) return <HiVideoCamera className="w-4 h-4" />
  if (t.includes('screenshot') || t.includes('png')) return <HiDevicePhoneMobile className="w-4 h-4" />
  return <HiPhoto className="w-4 h-4" />
}

function getPriorityColor(priority: string) {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return 'bg-red-100 text-red-700'
  if (p === 'medium') return 'bg-amber-100 text-amber-700'
  return 'bg-green-100 text-green-700'
}

// ============================================================
// GLASS CARD COMPONENT
// ============================================================
function GlassCard({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md ${className}`}>
      {children}
    </div>
  )
}

// ============================================================
// STORAGE BAR COMPONENT
// ============================================================
function StorageBar({ usedGB, freeGB, recoverableGB, compact = false }: { usedGB: number; freeGB: number; recoverableGB: number; compact?: boolean }) {
  const totalGB = usedGB + freeGB
  const usedPct = (usedGB / totalGB) * 100
  const recoverablePct = (recoverableGB / totalGB) * 100
  const freePct = (freeGB / totalGB) * 100

  return (
    <div className={compact ? '' : 'space-y-2'}>
      <div className={`w-full rounded-full overflow-hidden flex ${compact ? 'h-2' : 'h-4'}`} style={{ background: 'hsl(0 0% 94%)' }}>
        <div className="bg-foreground/80 transition-all duration-700" style={{ width: `${usedPct - recoverablePct}%` }} />
        <div className="transition-all duration-700" style={{ width: `${recoverablePct}%`, background: 'repeating-linear-gradient(45deg, hsl(0 0% 70%), hsl(0 0% 70%) 2px, hsl(0 0% 80%) 2px, hsl(0 0% 80%) 4px)' }} />
        <div style={{ width: `${freePct}%` }} />
      </div>
      {!compact && (
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-foreground/80" /> Used ({(usedGB - recoverableGB).toFixed(1)} GB)</span>
          <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: 'repeating-linear-gradient(45deg, hsl(0 0% 70%), hsl(0 0% 70%) 1px, hsl(0 0% 80%) 1px, hsl(0 0% 80%) 2px)' }} /> Recoverable ({recoverableGB} GB)</span>
          <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-muted" /> Free ({freeGB} GB)</span>
        </div>
      )}
    </div>
  )
}

// ============================================================
// SKELETON LOADER
// ============================================================
function SkeletonCard() {
  return (
    <GlassCard className="p-5 space-y-3">
      <div className="animate-pulse bg-muted rounded-lg h-4 w-3/4" />
      <div className="animate-pulse bg-muted rounded-lg h-3 w-1/2" />
      <div className="animate-pulse bg-muted rounded-lg h-3 w-5/6" />
      <div className="animate-pulse bg-muted rounded-lg h-8 w-full mt-2" />
    </GlassCard>
  )
}

// ============================================================
// COUNT-UP COMPONENT
// ============================================================
function CountUpValue({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  const animRef = useRef<number | null>(null)

  useEffect(() => {
    const startTime = performance.now()
    const duration = 2000
    const animate = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(parseFloat((eased * value).toFixed(1)))
      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate)
      }
    }
    animRef.current = requestAnimationFrame(animate)
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [value])

  return <span>{display}{suffix}</span>
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MAIN PAGE
// ============================================================
export default function Page() {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabType>('home')
  const [screen, setScreen] = useState<ScreenType>('home')

  // Data
  const [analysisResult, setAnalysisResult] = useState<MediaAnalysisResult | null>(null)
  const [savingsReport, setSavingsReport] = useState<SavingsReportResult | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Scan results state
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [qualityMap, setQualityMap] = useState<Map<string, number>>(new Map())
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [expandedHistory, setExpandedHistory] = useState<Set<string>>(new Set())

  // Compression progress
  const [progress, setProgress] = useState(0)
  const [currentFileIndex, setCurrentFileIndex] = useState(0)
  const [currentFileName, setCurrentFileName] = useState('')
  const [compressionCancelled, setCancelledRef] = useState(false)
  const cancelledRef = useRef(false)

  // Loading / error
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [reportLoading, setReportLoading] = useState(false)

  // Settings
  const [photoQuality, setPhotoQuality] = useState(85)
  const [videoQuality, setVideoQuality] = useState(75)
  const [iCloudOptimization, setICloudOptimization] = useState(false)
  const [originalHandling, setOriginalHandling] = useState<'replace' | 'backup' | 'ask'>('backup')
  const [storageThreshold, setStorageThreshold] = useState(5)

  // Computed
  const currentAnalysis = useMemo(() => {
    if (showSample && !analysisResult) return SAMPLE_ANALYSIS
    return analysisResult
  }, [showSample, analysisResult])

  const allFiles = useMemo(() => {
    if (!currentAnalysis) return []
    const cats = Array.isArray(currentAnalysis.categories) ? currentAnalysis.categories : []
    return cats.flatMap(c => Array.isArray(c?.files) ? c.files : [])
  }, [currentAnalysis])

  const selectedCount = selectedFiles.size
  const totalFileCount = allFiles.length

  // ============================================================
  // HANDLERS
  // ============================================================
  const handleScanLibrary = useCallback(async () => {
    setError(null)
    setLoading(true)
    setScreen('scanning')
    setActiveAgentId(MEDIA_ANALYSIS_AGENT_ID)

    const message = `Analyze this iOS media library metadata and provide compression recommendations:\n\nMedia Library Summary:\n- Total photos: 2,847 (12.4 GB)\n- Total videos: 156 (35.2 GB)\n- Screenshots: 423 (1.8 GB)\n- Total storage used: 49.4 GB\n\nLargest files:\n1. vacation_4k_video.mov - 2.1 GB - 4K video - 2024-06-15\n2. birthday_party.mp4 - 1.8 GB - 1080p video - 2024-03-22\n3. concert_recording.mov - 1.5 GB - 4K video - 2024-08-10\n4. kids_recital.mp4 - 1.2 GB - 1080p video - 2024-01-18\n5. drone_footage.mov - 980 MB - 4K video - 2024-07-04\n6. wedding_clip.mp4 - 850 MB - 1080p video - 2023-09-15\n7. travel_vlog.mov - 720 MB - 1080p video - 2024-05-20\n8. pet_video.mp4 - 650 MB - 1080p video - 2024-04-11\n\nPhoto categories:\n- HEIC photos (avg 3.2 MB each): 1,890 files\n- JPEG photos (avg 4.8 MB each): 534 files\n- PNG screenshots (avg 4.2 MB each): 423 files\n- RAW photos (avg 25 MB each): 0 files\n\nDuplicate detection:\n- 47 potential duplicate photo pairs detected\n- 12 near-identical screenshots found\n\nPlease provide prioritized compression recommendations with estimated space savings per category.`

    try {
      const result = await callAIAgent(message, MEDIA_ANALYSIS_AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as MediaAnalysisResult | undefined
        if (data) {
          setAnalysisResult(data)
          // Initialize quality map & selections
          const qm = new Map<string, number>()
          const sel = new Set<string>()
          const cats = Array.isArray(data.categories) ? data.categories : []
          cats.forEach(cat => {
            const files = Array.isArray(cat?.files) ? cat.files : []
            files.forEach(f => {
              const qs = parseInt(f?.quality_setting ?? '75', 10)
              qm.set(f.file_name, isNaN(qs) ? 75 : qs)
              sel.add(f.file_name)
            })
          })
          setQualityMap(qm)
          setSelectedFiles(sel)
          setExpandedCategories(new Set(cats.map(c => c.category_name)))
          setScreen('scan-results')
        } else {
          setError('No analysis data returned from agent.')
          setScreen('home')
        }
      } else {
        setError(result?.error ?? 'Failed to analyze media library.')
        setScreen('home')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unexpected error occurred.')
      setScreen('home')
    }

    setLoading(false)
  }, [])

  const handleSelectAll = useCallback(() => {
    if (selectedFiles.size === totalFileCount) {
      setSelectedFiles(new Set())
    } else {
      setSelectedFiles(new Set(allFiles.map(f => f.file_name)))
    }
  }, [selectedFiles.size, totalFileCount, allFiles])

  const handleQualityPreset = useCallback((preset: number) => {
    const qm = new Map<string, number>()
    allFiles.forEach(f => qm.set(f.file_name, preset))
    setQualityMap(qm)
  }, [allFiles])

  const toggleCategory = useCallback((name: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }, [])

  const toggleFile = useCallback((fileName: string) => {
    setSelectedFiles(prev => {
      const next = new Set(prev)
      if (next.has(fileName)) next.delete(fileName)
      else next.add(fileName)
      return next
    })
  }, [])

  const setFileQuality = useCallback((fileName: string, value: number) => {
    setQualityMap(prev => {
      const next = new Map(prev)
      next.set(fileName, value)
      return next
    })
  }, [])

  // Compression simulation
  const startCompression = useCallback(() => {
    if (selectedCount === 0) return
    setScreen('compressing')
    setProgress(0)
    setCurrentFileIndex(0)
    cancelledRef.current = false
    setCancelledRef(false)

    const selectedArr = allFiles.filter(f => selectedFiles.has(f.file_name))
    let prog = 0
    let fileIdx = 0

    const interval = setInterval(() => {
      if (cancelledRef.current) {
        clearInterval(interval)
        setScreen('scan-results')
        return
      }

      const increment = 2 + Math.random() * 6
      prog = Math.min(prog + increment, 100)
      fileIdx = Math.min(Math.floor((prog / 100) * selectedArr.length), selectedArr.length - 1)

      setProgress(prog)
      setCurrentFileIndex(fileIdx)
      setCurrentFileName(selectedArr[fileIdx]?.file_name ?? '')

      if (prog >= 100) {
        clearInterval(interval)
        // Add to history
        const newEntry: HistoryEntry = {
          id: `h${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          fileCount: selectedArr.length,
          spaceSaved: currentAnalysis?.total_recoverable_space ?? '3.2 GB',
          compressionRatio: '38%',
          categories: Array.isArray(currentAnalysis?.categories)
            ? currentAnalysis.categories.map(c => c?.category_name ?? 'Unknown')
            : []
        }
        setHistory(prev => [newEntry, ...prev])
        setScreen('complete')
      }
    }, 350)

    return () => clearInterval(interval)
  }, [selectedCount, allFiles, selectedFiles, currentAnalysis])

  const cancelCompression = useCallback(() => {
    cancelledRef.current = true
    setCancelledRef(true)
  }, [])

  // Generate savings report
  const handleGenerateReport = useCallback(async () => {
    setReportLoading(true)
    setActiveAgentId(SAVINGS_REPORT_AGENT_ID)

    const cats = Array.isArray(currentAnalysis?.categories) ? currentAnalysis.categories : []
    const catSummary = cats.map(c => `- ${c?.category_name ?? 'Unknown'}: ${Array.isArray(c?.files) ? c.files.length : 0} files, saved ${c?.estimated_savings ?? 'N/A'}`).join('\n')

    const message = `Generate a compression report for this session:\n\nCompression Session Summary:\n- Date: ${new Date().toISOString().split('T')[0]}\n- Total files compressed: ${selectedCount}\n- Total space before: 48 GB\n- Total space after: 44.8 GB\n- Total space saved: ${currentAnalysis?.total_recoverable_space ?? '3.2 GB'}\n\nBy category:\n${catSummary}\n\nDevice storage:\n- Before compression: 48 GB used / 16 GB free\n- After compression: 44.8 GB used / 19.2 GB free\n\nPlease generate a detailed savings report with optimization tips.`

    try {
      const result = await callAIAgent(message, SAVINGS_REPORT_AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result as SavingsReportResult | undefined
        if (data) {
          setSavingsReport(data)
        } else {
          setError('No report data returned.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate report.')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unexpected error occurred.')
    }

    setReportLoading(false)
  }, [currentAnalysis, selectedCount])

  // Tab navigation
  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab)
    if (tab === 'home') {
      if (screen !== 'scan-results' && screen !== 'compressing' && screen !== 'complete' && screen !== 'scanning') {
        setScreen('home')
      }
    } else if (tab === 'history') {
      setScreen('history')
    } else if (tab === 'settings') {
      setScreen('settings')
    }
  }, [screen])

  const goHome = useCallback(() => {
    setScreen('home')
    setActiveTab('home')
    setAnalysisResult(null)
    setSavingsReport(null)
    setSelectedFiles(new Set())
    setQualityMap(new Map())
    setError(null)
  }, [])

  // ============================================================
  // RENDER: Home Screen
  // ============================================================
  function renderHome() {
    return (
      <div className="space-y-5 pb-6">
        {/* Storage overview */}
        <GlassCard className="p-5">
          <h2 className="text-sm font-medium text-muted-foreground mb-3 tracking-tight">Device Storage</h2>
          <StorageBar usedGB={48} freeGB={16} recoverableGB={3.2} />
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-tight">48</span>
            <span className="text-sm text-muted-foreground">GB used of 64 GB</span>
          </div>
        </GlassCard>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3">
          <GlassCard className="p-4 text-center">
            <HiPhoto className="w-5 h-5 mx-auto mb-1.5 text-muted-foreground" />
            <div className="text-xl font-semibold tracking-tight">2,847</div>
            <div className="text-xs text-muted-foreground">Photos</div>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <HiVideoCamera className="w-5 h-5 mx-auto mb-1.5 text-muted-foreground" />
            <div className="text-xl font-semibold tracking-tight">156</div>
            <div className="text-xs text-muted-foreground">Videos</div>
          </GlassCard>
          <GlassCard className="p-4 text-center">
            <HiArrowTrendingDown className="w-5 h-5 mx-auto mb-1.5 text-muted-foreground" />
            <div className="text-xl font-semibold tracking-tight">~3.2</div>
            <div className="text-xs text-muted-foreground">GB Savings</div>
          </GlassCard>
        </div>

        {/* Scan CTA */}
        <button onClick={handleScanLibrary} disabled={loading} className="w-full py-3.5 px-6 bg-foreground text-background rounded-[0.875rem] font-medium text-sm tracking-tight transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
          {loading ? (
            <><HiArrowPath className="w-4 h-4 animate-spin" /> Scanning...</>
          ) : (
            <><HiMagnifyingGlass className="w-4 h-4" /> Scan Library</>
          )}
        </button>

        {/* Recent Activity */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 tracking-tight">Recent Activity</h3>
          {history.length === 0 ? (
            <GlassCard className="p-6 text-center">
              <HiFolder className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No compression sessions yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Tap Scan Library to get started</p>
            </GlassCard>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 3).map(entry => (
                <GlassCard key={entry.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <HiCheckCircle className="w-4 h-4 text-foreground/60" />
                    </div>
                    <div>
                      <div className="text-sm font-medium tracking-tight">{entry.spaceSaved} saved</div>
                      <div className="text-xs text-muted-foreground">{entry.date} - {entry.fileCount} files</div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{entry.compressionRatio}</span>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Scanning (skeleton)
  // ============================================================
  function renderScanning() {
    return (
      <div className="space-y-4 pb-6">
        <div className="text-center py-6">
          <HiArrowPath className="w-8 h-8 mx-auto mb-3 animate-spin text-muted-foreground" />
          <h2 className="text-lg font-semibold tracking-tight">Analyzing your library...</h2>
          <p className="text-sm text-muted-foreground mt-1">This may take a moment</p>
        </div>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <div className="grid grid-cols-2 gap-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Scan Results
  // ============================================================
  function renderScanResults() {
    const data = currentAnalysis
    if (!data) return null

    const categories = Array.isArray(data.categories) ? data.categories : []
    const tips = Array.isArray(data.optimization_tips) ? data.optimization_tips : []

    return (
      <div className="space-y-4 pb-24">
        {/* Back button */}
        <button onClick={goHome} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <HiChevronDown className="w-4 h-4 rotate-90" /> Back
        </button>

        {/* Summary banner */}
        <GlassCard className="p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold tracking-tight">Scan Complete</h2>
            <span className="text-xs px-2.5 py-1 rounded-full bg-foreground/5 text-muted-foreground font-medium">{data.total_files_analyzed ?? 0} files</span>
          </div>
          <div className="text-3xl font-semibold tracking-tight">{data.total_recoverable_space ?? '0 GB'}</div>
          <p className="text-sm text-muted-foreground mt-1">recoverable space found</p>
        </GlassCard>

        {/* Batch controls */}
        <GlassCard className="p-4">
          <div className="flex items-center justify-between">
            <button onClick={handleSelectAll} className="flex items-center gap-2 text-sm font-medium">
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedFiles.size === totalFileCount ? 'bg-foreground border-foreground' : 'border-muted-foreground/40'}`}>
                {selectedFiles.size === totalFileCount && <HiCheckCircle className="w-3 h-3 text-background" />}
              </div>
              Select All ({selectedCount}/{totalFileCount})
            </button>
            <div className="flex gap-1.5">
              {[{ label: 'Light', value: 90 }, { label: 'Balanced', value: 75 }, { label: 'Max', value: 50 }].map(preset => (
                <button key={preset.label} onClick={() => handleQualityPreset(preset.value)} className="px-2.5 py-1 text-xs rounded-full border border-border hover:bg-muted transition-colors font-medium">
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Categories */}
        {categories.map(cat => {
          const files = Array.isArray(cat?.files) ? cat.files : []
          const isExpanded = expandedCategories.has(cat.category_name)

          return (
            <GlassCard key={cat.category_name} className="overflow-hidden">
              <button onClick={() => toggleCategory(cat.category_name)} className="w-full p-4 flex items-center justify-between text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    {cat.category_name?.toLowerCase().includes('video') ? <HiVideoCamera className="w-4 h-4" /> :
                     cat.category_name?.toLowerCase().includes('duplicate') ? <HiDocumentDuplicate className="w-4 h-4" /> :
                     cat.category_name?.toLowerCase().includes('screenshot') ? <HiDevicePhoneMobile className="w-4 h-4" /> :
                     <HiPhoto className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-sm font-medium tracking-tight">{cat.category_name}</div>
                    <div className="text-xs text-muted-foreground">{cat.file_count} files - {cat.current_size}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPriorityColor(cat.priority)}`}>{cat.priority}</span>
                  <span className="text-xs text-muted-foreground font-medium">{cat.estimated_savings}</span>
                  {isExpanded ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border/50">
                  {files.map(file => {
                    const isSelected = selectedFiles.has(file.file_name)
                    const quality = qualityMap.get(file.file_name) ?? 75

                    return (
                      <div key={file.file_name} className="p-4 border-b border-border/30 last:border-b-0">
                        <div className="flex items-start gap-3">
                          <button onClick={() => toggleFile(file.file_name)} className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${isSelected ? 'bg-foreground border-foreground' : 'border-muted-foreground/40'}`}>
                            {isSelected && <HiCheckCircle className="w-3 h-3 text-background" />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              {getFileIcon(file.file_type)}
                              <span className="text-sm font-medium truncate tracking-tight">{file.file_name}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                              <span>{file.current_size}</span>
                              <HiArrowDown className="w-3 h-3" />
                              <span className="text-foreground font-medium">{file.projected_size}</span>
                              <span className="ml-auto text-foreground/70">-{file.savings}</span>
                            </div>
                            {cat.category_name?.toLowerCase() !== 'duplicates' && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground w-6">{quality}%</span>
                                <input type="range" min={10} max={100} value={quality} onChange={e => setFileQuality(file.file_name, parseInt(e.target.value, 10))} className="flex-1 h-1 rounded-full accent-foreground" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </GlassCard>
          )
        })}

        {/* Optimization Tips */}
        {tips.length > 0 && (
          <GlassCard className="p-4">
            <h3 className="text-sm font-medium tracking-tight mb-3 flex items-center gap-2"><HiLightBulb className="w-4 h-4" /> Optimization Tips</h3>
            <ul className="space-y-2">
              {tips.map((tip, i) => (
                <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/50 mt-1.5 flex-shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </GlassCard>
        )}

        {/* Compress CTA - fixed bottom */}
        <div className="fixed bottom-16 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent">
          <button onClick={startCompression} disabled={selectedCount === 0} className="w-full py-3.5 px-6 bg-foreground text-background rounded-[0.875rem] font-medium text-sm tracking-tight transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
            <HiArrowTrendingDown className="w-4 h-4" /> Compress {selectedCount} Files
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Compression Progress
  // ============================================================
  function renderCompressing() {
    const total = selectedCount || 1

    return (
      <div className="space-y-6 pb-6">
        <div className="text-center py-8">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(0 0% 94%)" strokeWidth="6" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(0 0% 9%)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 42}`} strokeDashoffset={`${2 * Math.PI * 42 * (1 - progress / 100)}`} className="transition-all duration-300" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-semibold tracking-tight">{Math.round(progress)}%</span>
            </div>
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Compressing Files</h2>
          <p className="text-sm text-muted-foreground mt-1">Processing {currentFileIndex + 1} of {total} files</p>
        </div>

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <HiArrowPath className="w-4 h-4 animate-spin text-muted-foreground flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate tracking-tight">{currentFileName || 'Preparing...'}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Optimizing quality and reducing size</div>
            </div>
          </div>
        </GlassCard>

        {/* Progress bar */}
        <div className="px-1">
          <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-foreground transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="text-center">
          <button onClick={cancelCompression} className="px-6 py-2.5 rounded-[0.875rem] border border-border text-sm font-medium hover:bg-muted transition-colors">
            Cancel
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Compression Complete
  // ============================================================
  function renderComplete() {
    const report = showSample && !savingsReport ? SAMPLE_REPORT : savingsReport
    const breakdownItems = Array.isArray(report?.breakdown) ? report.breakdown : []
    const topSavings = Array.isArray(report?.top_savings) ? report.top_savings : []
    const furtherTips = Array.isArray(report?.further_tips) ? report.further_tips : []

    const savingsValue = parseFloat(currentAnalysis?.total_recoverable_space?.replace(/[^0-9.]/g, '') ?? '3.2')

    return (
      <div className="space-y-5 pb-6">
        {/* Success header */}
        <div className="text-center py-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-foreground/5 flex items-center justify-center">
            <HiCheckCircle className="w-10 h-10 text-foreground" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Compression Complete</h2>
          <div className="text-4xl font-semibold tracking-tight mt-2">
            <CountUpValue value={savingsValue} suffix=" GB" />
          </div>
          <p className="text-sm text-muted-foreground mt-1">storage recovered</p>
        </div>

        {/* Before / After storage */}
        <GlassCard className="p-5">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Storage Comparison</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Before</span>
                <span>48 GB used</span>
              </div>
              <StorageBar usedGB={48} freeGB={16} recoverableGB={0} compact />
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>After</span>
                <span>{(48 - savingsValue).toFixed(1)} GB used</span>
              </div>
              <StorageBar usedGB={48 - savingsValue} freeGB={16 + savingsValue} recoverableGB={0} compact />
            </div>
          </div>
        </GlassCard>

        {/* View Report CTA */}
        {!report && (
          <button onClick={handleGenerateReport} disabled={reportLoading} className="w-full py-3.5 px-6 bg-foreground text-background rounded-[0.875rem] font-medium text-sm tracking-tight transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
            {reportLoading ? (
              <><HiArrowPath className="w-4 h-4 animate-spin" /> Generating Report...</>
            ) : (
              <><HiChartBar className="w-4 h-4" /> View Detailed Report</>
            )}
          </button>
        )}

        {/* Report content */}
        {report && (
          <div className="space-y-4">
            {/* Headline */}
            <GlassCard className="p-5">
              <h3 className="text-xl font-semibold tracking-tight">{report.summary_headline ?? 'Compression Report'}</h3>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="text-center">
                  <div className="text-lg font-semibold tracking-tight">{report.total_space_saved ?? '---'}</div>
                  <div className="text-xs text-muted-foreground">Saved</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold tracking-tight">{report.total_files_compressed ?? 0}</div>
                  <div className="text-xs text-muted-foreground">Files</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold tracking-tight">{report.average_compression_ratio ?? '---'}</div>
                  <div className="text-xs text-muted-foreground">Ratio</div>
                </div>
              </div>
            </GlassCard>

            {/* Breakdown table */}
            {breakdownItems.length > 0 && (
              <GlassCard className="p-5">
                <h3 className="text-sm font-medium tracking-tight mb-3">Breakdown by Category</h3>
                <div className="space-y-3">
                  {breakdownItems.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                      <div>
                        <div className="text-sm font-medium tracking-tight">{item.category ?? 'Unknown'}</div>
                        <div className="text-xs text-muted-foreground">{item.files_compressed ?? 0} files | {item.before_size ?? '?'} {'->'} {item.after_size ?? '?'}</div>
                      </div>
                      <span className="text-sm font-medium tracking-tight">{item.space_saved ?? '---'}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Top savings */}
            {topSavings.length > 0 && (
              <GlassCard className="p-5">
                <h3 className="text-sm font-medium tracking-tight mb-3">Top Space Savings</h3>
                <div className="space-y-2">
                  {topSavings.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium">{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate tracking-tight">{item.file_name ?? 'Unknown'}</div>
                        <div className="text-xs text-muted-foreground">{item.before ?? '?'} {'->'} {item.after ?? '?'}</div>
                      </div>
                      <span className="text-sm font-medium text-foreground/80">{item.saved ?? '---'}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Quality assessment */}
            {report.quality_assessment && (
              <GlassCard className="p-5">
                <h3 className="text-sm font-medium tracking-tight mb-2 flex items-center gap-2"><HiShieldCheck className="w-4 h-4" /> Quality Assessment</h3>
                <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(report.quality_assessment)}</div>
              </GlassCard>
            )}

            {/* Further tips */}
            {furtherTips.length > 0 && (
              <div>
                <h3 className="text-sm font-medium tracking-tight mb-3 flex items-center gap-2"><HiLightBulb className="w-4 h-4" /> Further Optimization Tips</h3>
                <div className="space-y-3">
                  {furtherTips.map((tip, i) => (
                    <GlassCard key={i} className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <HiInformationCircle className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium tracking-tight">{tip.tip_title ?? 'Tip'}</div>
                          <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{tip.tip_description ?? ''}</div>
                          {tip.potential_savings && (
                            <span className="inline-block mt-1.5 text-xs px-2 py-0.5 rounded-full bg-foreground/5 font-medium">Potential: {tip.potential_savings}</span>
                          )}
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Back home */}
        <button onClick={goHome} className="w-full py-3 px-6 rounded-[0.875rem] border border-border text-sm font-medium hover:bg-muted transition-colors text-center">
          Back to Home
        </button>
      </div>
    )
  }

  // ============================================================
  // RENDER: History Screen
  // ============================================================
  function renderHistory() {
    // Cumulative savings
    const totalSaved = history.reduce((sum, entry) => {
      const val = parseFloat(entry.spaceSaved?.replace(/[^0-9.]/g, '') ?? '0')
      return sum + val
    }, 0)

    return (
      <div className="space-y-5 pb-6">
        {/* Cumulative stat */}
        <GlassCard className="p-5 text-center">
          <HiChartBar className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
          <div className="text-3xl font-semibold tracking-tight">{totalSaved.toFixed(1)} GB</div>
          <p className="text-sm text-muted-foreground mt-1">Total space recovered</p>
          <p className="text-xs text-muted-foreground">{history.length} compression sessions</p>
        </GlassCard>

        {/* Timeline */}
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 tracking-tight">Session History</h3>
          {history.length === 0 ? (
            <GlassCard className="p-6 text-center">
              <HiClock className="w-8 h-8 mx-auto mb-2 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No sessions yet</p>
            </GlassCard>
          ) : (
            <div className="space-y-2">
              {history.map(entry => {
                const isExpanded = expandedHistory.has(entry.id)
                return (
                  <GlassCard key={entry.id} className="overflow-hidden">
                    <button onClick={() => {
                      setExpandedHistory(prev => {
                        const next = new Set(prev)
                        if (next.has(entry.id)) next.delete(entry.id)
                        else next.add(entry.id)
                        return next
                      })
                    }} className="w-full p-4 flex items-center justify-between text-left">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <HiCalendar className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-sm font-medium tracking-tight">{entry.spaceSaved} saved</div>
                          <div className="text-xs text-muted-foreground">{entry.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{entry.compressionRatio}</span>
                        {isExpanded ? <HiChevronUp className="w-4 h-4 text-muted-foreground" /> : <HiChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-border/30 pt-3">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-muted-foreground">Files compressed</span>
                            <div className="font-medium mt-0.5">{entry.fileCount}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Compression ratio</span>
                            <div className="font-medium mt-0.5">{entry.compressionRatio}</div>
                          </div>
                          <div className="col-span-2">
                            <span className="text-muted-foreground">Categories</span>
                            <div className="flex gap-1.5 mt-1 flex-wrap">
                              {Array.isArray(entry.categories) && entry.categories.map(cat => (
                                <span key={cat} className="px-2 py-0.5 rounded-full bg-muted text-xs font-medium">{cat}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </GlassCard>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // RENDER: Settings Screen
  // ============================================================
  function renderSettings() {
    return (
      <div className="space-y-5 pb-6">
        {/* Quality presets */}
        <GlassCard className="p-5">
          <h3 className="text-sm font-medium tracking-tight mb-4 flex items-center gap-2"><HiAdjustmentsHorizontal className="w-4 h-4" /> Default Quality Presets</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-muted-foreground flex items-center gap-2"><HiPhoto className="w-4 h-4" /> Photos</label>
                <span className="text-sm font-medium">{photoQuality}%</span>
              </div>
              <input type="range" min={10} max={100} value={photoQuality} onChange={e => setPhotoQuality(parseInt(e.target.value, 10))} className="w-full h-1.5 rounded-full accent-foreground" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-muted-foreground flex items-center gap-2"><HiVideoCamera className="w-4 h-4" /> Videos</label>
                <span className="text-sm font-medium">{videoQuality}%</span>
              </div>
              <input type="range" min={10} max={100} value={videoQuality} onChange={e => setVideoQuality(parseInt(e.target.value, 10))} className="w-full h-1.5 rounded-full accent-foreground" />
            </div>
          </div>
        </GlassCard>

        {/* iCloud optimization */}
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                <HiCloud className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium tracking-tight">iCloud Optimization</div>
                <div className="text-xs text-muted-foreground mt-0.5">Offload originals to iCloud after compression</div>
              </div>
            </div>
            <button onClick={() => setICloudOptimization(!iCloudOptimization)} className={`relative w-10 h-6 rounded-full transition-colors ${iCloudOptimization ? 'bg-foreground' : 'bg-muted'}`}>
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${iCloudOptimization ? 'translate-x-4.5 left-0' : 'left-0.5'}`} style={{ transform: iCloudOptimization ? 'translateX(18px)' : 'translateX(0)' }} />
            </button>
          </div>
        </GlassCard>

        {/* Original file handling */}
        <GlassCard className="p-5">
          <h3 className="text-sm font-medium tracking-tight mb-3 flex items-center gap-2"><HiFolder className="w-4 h-4" /> Original File Handling</h3>
          <div className="space-y-2">
            {([
              { value: 'replace' as const, label: 'Replace Originals', desc: 'Save maximum space by replacing files' },
              { value: 'backup' as const, label: 'Keep Backup', desc: 'Store originals in a backup folder' },
              { value: 'ask' as const, label: 'Ask Each Time', desc: 'Choose for each compression session' },
            ]).map(option => (
              <button key={option.value} onClick={() => setOriginalHandling(option.value)} className={`w-full p-3 rounded-xl text-left flex items-center gap-3 transition-colors ${originalHandling === option.value ? 'bg-foreground/5 border border-foreground/20' : 'hover:bg-muted'}`}>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${originalHandling === option.value ? 'border-foreground' : 'border-muted-foreground/40'}`}>
                  {originalHandling === option.value && <div className="w-2 h-2 rounded-full bg-foreground" />}
                </div>
                <div>
                  <div className="text-sm font-medium tracking-tight">{option.label}</div>
                  <div className="text-xs text-muted-foreground">{option.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Storage threshold */}
        <GlassCard className="p-5">
          <h3 className="text-sm font-medium tracking-tight mb-3 flex items-center gap-2"><HiBell className="w-4 h-4" /> Storage Alert Threshold</h3>
          <p className="text-xs text-muted-foreground mb-3">Get notified when free storage drops below this level</p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Threshold</span>
            <span className="text-sm font-medium">{storageThreshold} GB</span>
          </div>
          <input type="range" min={1} max={20} value={storageThreshold} onChange={e => setStorageThreshold(parseInt(e.target.value, 10))} className="w-full h-1.5 rounded-full accent-foreground" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>1 GB</span>
            <span>20 GB</span>
          </div>
        </GlassCard>
      </div>
    )
  }

  // ============================================================
  // RENDER: Active screen
  // ============================================================
  function renderScreen() {
    switch (screen) {
      case 'home': return renderHome()
      case 'scanning': return renderScanning()
      case 'scan-results': return renderScanResults()
      case 'compressing': return renderCompressing()
      case 'complete': return renderComplete()
      case 'history': return renderHistory()
      case 'settings': return renderSettings()
      default: return renderHome()
    }
  }

  // Determine visible tab
  const currentTab: TabType = screen === 'history' ? 'history' : screen === 'settings' ? 'settings' : 'home'

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55', background: 'linear-gradient(135deg, hsl(0 0% 99%) 0%, hsl(210 10% 98%) 35%, hsl(0 0% 98%) 70%, hsl(220 8% 99%) 100%)' }}>
        {/* Header */}
        <div className="sticky top-0 z-40 backdrop-blur-[16px] bg-white/75 border-b border-border/50">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center">
                <HiPhoto className="w-4 h-4 text-background" />
              </div>
              <h1 className="text-base font-semibold tracking-tight">PhotoSlim</h1>
            </div>
            <div className="flex items-center gap-3">
              {/* Sample Data Toggle */}
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs text-muted-foreground">Sample Data</span>
                <button onClick={() => setShowSample(!showSample)} className={`relative w-9 h-5 rounded-full transition-colors ${showSample ? 'bg-foreground' : 'bg-muted'}`}>
                  <span className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform" style={{ transform: showSample ? 'translateX(18px)' : 'translateX(2px)' }} />
                </button>
              </label>
              {/* Storage mini bar */}
              <div className="w-20">
                <StorageBar usedGB={48} freeGB={16} recoverableGB={3.2} compact />
              </div>
            </div>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="max-w-lg mx-auto px-4 pt-3">
            <div className="flex items-center gap-3 p-3 rounded-[0.875rem] bg-red-50 border border-red-200">
              <HiExclamationTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <p className="text-sm text-red-700 flex-1">{error}</p>
              <button onClick={() => setError(null)} className="p-1 hover:bg-red-100 rounded-lg transition-colors">
                <HiXMark className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="max-w-lg mx-auto px-4 pt-5 pb-20 overflow-y-auto">
          {renderScreen()}
        </main>

        {/* Agent status */}
        <div className="max-w-lg mx-auto px-4">
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 max-w-lg w-full px-4 pointer-events-none z-30">
            {activeAgentId && (
              <div className="pointer-events-auto backdrop-blur-[16px] bg-white/90 border border-border/50 rounded-xl px-3 py-2 shadow-md flex items-center gap-2 w-fit mx-auto">
                <HiArrowPath className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {activeAgentId === MEDIA_ANALYSIS_AGENT_ID ? 'Media Analysis Agent' : 'Savings Report Agent'} is working...
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Tab Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-[16px] bg-white/75 border-t border-border/50">
          <div className="max-w-lg mx-auto flex">
            {([
              { tab: 'home' as const, icon: HiHome, label: 'Home' },
              { tab: 'history' as const, icon: HiClock, label: 'History' },
              { tab: 'settings' as const, icon: HiCog, label: 'Settings' },
            ]).map(({ tab, icon: Icon, label }) => (
              <button key={tab} onClick={() => handleTabChange(tab)} className={`flex-1 flex flex-col items-center py-2.5 transition-colors ${currentTab === tab ? 'text-foreground' : 'text-muted-foreground'}`}>
                <Icon className="w-5 h-5" />
                <span className="text-[10px] mt-0.5 font-medium">{label}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* Agent info footer (above tabs) */}
        {screen === 'home' && (
          <div className="max-w-lg mx-auto px-4 pb-20">
            <GlassCard className="p-3 mt-2">
              <div className="text-xs text-muted-foreground font-medium mb-1.5">Powered by AI Agents</div>
              <div className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === MEDIA_ANALYSIS_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] text-muted-foreground">Media Analysis</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${activeAgentId === SAVINGS_REPORT_AGENT_ID ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[11px] text-muted-foreground">Savings Report</span>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
