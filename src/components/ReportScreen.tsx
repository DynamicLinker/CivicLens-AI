import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Upload, Sparkles, AlertCircle, CheckCircle, 
  MapPin, Sliders, MessageSquare, ShieldAlert, RefreshCw, Key,
  Check, Activity, FileText, Zap, AlertTriangle, Users, ArrowRight, X
} from 'lucide-react';
import { CivicIssue, IssueType, PriorityType, IssueStatus } from '../types';

interface ReportScreenProps {
  onSubmitIssue: (
    issue: Omit<CivicIssue, 'id' | 'createdAt' | 'upvotes' | 'reporterName' | 'status'>,
    autoSwitchTab?: boolean,
    scoreBonus?: number
  ) => void;
  onViewMap?: () => void;
  demoTriggerCount?: number;
}

// Preset demo images that the user can choose to quickly test the app
const DEMO_IMAGES = [
  {
    name: 'Pothole',
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
    description: 'A deep pothole in the asphalt.'
  },
  {
    name: 'Streetlight',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=400',
    description: 'Malfunctioning streetlight.'
  },
  {
    name: 'Garbage Overflow',
    url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400',
    description: 'Dumpsters with trash piling up.'
  }
];

export default function ReportScreen({ onSubmitIssue, onViewMap, demoTriggerCount }: ReportScreenProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // Form Fields
  const [issueType, setIssueType] = useState<IssueType>('Other');
  const [severityScore, setSeverityScore] = useState<number>(5);
  const [aiDescription, setAiDescription] = useState<string>('');
  const [userDescription, setUserDescription] = useState<string>('');
  const [priority, setPriority] = useState<PriorityType>('Medium');
  const [suggestedAction, setSuggestedAction] = useState<string>('');
  const [confidence, setConfidence] = useState<number | undefined>(undefined);
  const [locationName, setLocationName] = useState<string>('');
  
  // Custom Map pin picking for the mini map
  const [pinX, setPinX] = useState<number>(50);
  const [pinY, setPinY] = useState<number>(50);
  const [hasPickedPin, setHasPickedPin] = useState<boolean>(false);

  // 5-Agent Pipeline States
  const [pipelineState, setPipelineState] = useState<'idle' | 'running' | 'success' | 'failed' | 'rejected'>('idle');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [agentStatus, setAgentStatus] = useState({
    vision: 'idle' as 'idle' | 'running' | 'success' | 'failed',
    validator: 'idle' as 'idle' | 'running' | 'success' | 'failed',
    cluster: 'idle' as 'idle' | 'running' | 'success' | 'failed',
    priority: 'idle' as 'idle' | 'running' | 'success' | 'failed',
    reporter: 'idle' as 'idle' | 'running' | 'success' | 'failed'
  });

  const [agentTimes, setAgentTimes] = useState<{
    vision?: string;
    validator?: string;
    cluster?: string;
    priority?: string;
    reporter?: string;
  }>({});

  // Agents JSON Outputs
  const [visionOutput, setVisionOutput] = useState<any>(null);
  const [validationOutput, setValidationOutput] = useState<any>(null);
  const [clusterOutput, setClusterOutput] = useState<any>(null);
  const [priorityOutput, setPriorityOutput] = useState<any>(null);
  const [reporterOutput, setReporterOutput] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-run Demo mode when triggered
  React.useEffect(() => {
    if (demoTriggerCount !== undefined && demoTriggerCount > 0) {
      startDemoSimulation();
    }
  }, [demoTriggerCount]);

  const startDemoSimulation = async () => {
    resetForm();
    setPipelineState('running');
    setActiveStep(1);
    setImagePreview('https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400');
    setBase64Image('DEMO_MODE_PLACEHOLDER');
    setAgentStatus({
      vision: 'running',
      validator: 'idle',
      cluster: 'idle',
      priority: 'idle',
      reporter: 'idle'
    });
    setAgentTimes({});

    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    // Step 1: Vision (1.5s)
    await sleep(1500);
    const mockVision = {
      issue_type: "Pothole",
      severity_score: 8,
      description: "Severe deep pothole compromising road safety and traffic speed on main asphalt roadway.",
      priority: "High",
      confidence: 94,
      suggested_action: "Fill with hot-mix asphalt and level surface immediately."
    };
    setVisionOutput(mockVision);
    setAgentTimes(prev => ({ ...prev, vision: '1.4s' }));
    setAgentStatus(prev => ({ ...prev, vision: 'success', validator: 'running' }));
    setActiveStep(2);
    
    setIssueType('Pothole');
    setSeverityScore(8);
    setAiDescription(mockVision.description);
    setPriority('High');
    setSuggestedAction(mockVision.suggested_action);
    setConfidence(94);
    setPinX(42);
    setPinY(74);
    setHasPickedPin(true);
    setLocationName("Pine Street Crossroad, Sector 4");

    // Step 2: Validator (1.5s)
    await sleep(1500);
    const mockValidation = {
      is_valid: true,
      confidence: 98,
      reason: "Clear public infrastructure hazard verified on vehicular asphalt road.",
      rejected_reason: null
    };
    setValidationOutput(mockValidation);
    setAgentTimes(prev => ({ ...prev, validator: '1.3s' }));
    setAgentStatus(prev => ({ ...prev, validator: 'success', cluster: 'running' }));
    setActiveStep(3);

    // Step 3: Cluster (1.5s)
    await sleep(1500);
    const mockCluster = {
      is_cluster: true,
      cluster_size: 3,
      cluster_type: "Localized Hazard",
      escalation_needed: true,
      cluster_message: "3 related asphalt degradation reports detected within 50-meter radius. Escalation flagged."
    };
    setClusterOutput(mockCluster);
    setAgentTimes(prev => ({ ...prev, cluster: '1.5s' }));
    setAgentStatus(prev => ({ ...prev, cluster: 'success', priority: 'running' }));
    setActiveStep(4);

    // Step 4: Priority (1.5s)
    await sleep(1500);
    const mockPriority = {
      urgency_score: 85,
      urgency_label: "Critical",
      estimated_fix_days: 2,
      score_breakdown: {
        severity_weight: 25,
        cluster_weight: 20,
        danger_weight: 25,
        time_weight: 15
      }
    };
    setPriorityOutput(mockPriority);
    setAgentTimes(prev => ({ ...prev, priority: '1.2s' }));
    setAgentStatus(prev => ({ ...prev, priority: 'success', reporter: 'running' }));
    setActiveStep(5);
    setPriority('Critical');
    setSeverityScore(9);

    // Step 5: Reporter (2.0s)
    await sleep(2000);
    const mockReporter = {
      report_title: "CRITICAL ELATION: Multi-Pothole Asphalt Hazard on Pine Street Roadway",
      formal_description: "A cluster of severe, deep potholes has compromised vehicular safety on Pine Street. This location is an active road with heavy public traffic, presenting immediate risks of tire rupture and swerve-related collisions.",
      recommended_action: "Dispatch emergency maintenance crew within 24 hours to secure, fill, and level the affected road section.",
      escalation_level: "Emergency Intervention",
      report_id: "CV903X7B"
    };
    setReporterOutput(mockReporter);
    setAgentTimes(prev => ({ ...prev, reporter: '1.6s' }));
    setAgentStatus(prev => ({ ...prev, reporter: 'success' }));
    setPipelineState('success');
    setAiDescription(mockReporter.formal_description);
    setSuggestedAction(mockReporter.recommended_action);

    // Submit issue behind the scenes
    onSubmitIssue({
      type: 'Pothole',
      severity: 9,
      aiDescription: mockReporter.formal_description,
      userDescription: "Demo simulation submitted.",
      priority: 'Critical',
      suggestedAction: mockReporter.recommended_action,
      imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400',
      confidence: 94,
      lat: 74,
      lng: 42,
      locationName: "Pine Street Crossroad, Sector 4",
      
      isValid: true,
      validationReason: mockValidation.reason,
      isCluster: true,
      clusterSize: 3,
      clusterType: "Localized Hazard",
      escalationNeeded: true,
      clusterMessage: mockCluster.cluster_message,
      urgencyScore: 85,
      urgencyLabel: "Critical",
      estimatedFixDays: 2,
      scoreBreakdown: mockPriority.score_breakdown,
      reportTitle: mockReporter.report_title,
      formalDescription: mockReporter.formal_description,
      escalationLevel: mockReporter.escalation_level,
      reportId: mockReporter.report_id
    }, false, 10);
  };

  // Helper to convert Image URL to Base64 (for demo images)
  const loadDemoImage = async (url: string) => {
    try {
      setPipelineState('running');
      setAgentStatus(prev => ({ ...prev, vision: 'running' }));
      setErrorMsg(null);
      
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        const base64Data = result.split(',')[1];
        setBase64Image(base64Data);
        setPipelineState('idle');
        setAgentStatus(prev => ({ ...prev, vision: 'idle' }));
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
      setImagePreview(url);
      setBase64Image(null);
      setPipelineState('idle');
      setAgentStatus(prev => ({ ...prev, vision: 'idle' }));
      setErrorMsg('Failed to process demo image due to CORS. Please upload a local image to analyze.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a valid image file.');
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      const base64Data = result.split(',')[1];
      setBase64Image(base64Data);
      
      // Reset pipeline state on new image select
      setPipelineState('idle');
      setActiveStep(0);
      setAgentStatus({
        vision: 'idle',
        validator: 'idle',
        cluster: 'idle',
        priority: 'idle',
        reporter: 'idle'
      });
      setVisionOutput(null);
      setValidationOutput(null);
      setClusterOutput(null);
      setPriorityOutput(null);
      setReporterOutput(null);
    };
    reader.readAsDataURL(file);
  };

  // Drag & drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // 5-Agent Sequential Pipeline
  const runPipeline = async () => {
    if (!base64Image) {
      setErrorMsg('Please upload or select a photo first.');
      return;
    }

    setPipelineState('running');
    setActiveStep(1);
    setErrorMsg(null);
    setSuccessMsg(null);
    setVisionOutput(null);
    setValidationOutput(null);
    setClusterOutput(null);
    setPriorityOutput(null);
    setReporterOutput(null);

    setAgentStatus({
      vision: 'running',
      validator: 'idle',
      cluster: 'idle',
      priority: 'idle',
      reporter: 'idle'
    });
    setAgentTimes({});

    let currentVisionResult = null;
    let currentValidationResult = null;
    let currentClusterResult = null;
    let currentPriorityResult = null;
    let currentReporterResult = null;

    // --- AGENT 1: Vision Agent ---
    const t1 = performance.now();
    try {
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: "image/jpeg",
          userDescription: userDescription
        })
      });

      if (!response.ok) {
        throw new Error(`Vision Agent failed with status: ${response.status}`);
      }

      const parsed = await response.json();
      currentVisionResult = parsed;
      setVisionOutput(parsed);
      const t1_end = performance.now();
      const dur1 = ((t1_end - t1) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, vision: dur1 }));
      setAgentStatus(prev => ({ ...prev, vision: 'success', validator: 'running' }));
      setActiveStep(2);

      // Auto-fill form fields
      if (parsed.issue_type) {
        const types: IssueType[] = ['Pothole', 'Broken Streetlight', 'Water Leakage', 'Garbage Overflow', 'Damaged Footpath', 'Other'];
        if (types.includes(parsed.issue_type)) setIssueType(parsed.issue_type);
      }
      if (typeof parsed.severity_score === 'number') {
        setSeverityScore(Math.min(10, Math.max(1, Math.round(parsed.severity_score))));
      }
      if (parsed.description) setAiDescription(parsed.description);
      if (parsed.priority) setPriority(parsed.priority);
      if (parsed.suggested_action) setSuggestedAction(parsed.suggested_action);
      if (typeof parsed.confidence === 'number') setConfidence(parsed.confidence);

    } catch (e) {
      const t1_end = performance.now();
      const dur1 = ((t1_end - t1) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, vision: dur1 }));
      console.error(e);
      setAgentStatus(prev => ({ ...prev, vision: 'failed' }));
      setPipelineState('failed');
      setErrorMsg('AI service temporarily unavailable. Please try again.');
      return;
    }

    // --- AGENT 2: Validation Agent ---
    const t2 = performance.now();
    try {
      const response = await fetch("/api/validate-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueData: currentVisionResult
        })
      });

      if (!response.ok) {
        throw new Error(`Validation Agent failed with status: ${response.status}`);
      }

      const parsed = await response.json();
      currentValidationResult = parsed;
      setValidationOutput(parsed);

      const t2_end = performance.now();
      const dur2 = ((t2_end - t2) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, validator: dur2 }));

      if (!parsed.is_valid) {
        setAgentStatus(prev => ({ ...prev, validator: 'success' }));
        setPipelineState('rejected');
        return;
      }

      setAgentStatus(prev => ({ ...prev, validator: 'success', cluster: 'running' }));
      setActiveStep(3);

    } catch (e) {
      const t2_end = performance.now();
      const dur2 = ((t2_end - t2) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, validator: dur2 }));
      console.error(e);
      setAgentStatus(prev => ({ ...prev, validator: 'failed' }));
      setPipelineState('failed');
      setErrorMsg('AI service temporarily unavailable. Please try again.');
      return;
    }

    // --- AGENT 3: Geo-Cluster Agent ---
    const t3 = performance.now();
    try {
      const mockNearbyIssues = [
        { id: 'issue-101', type: currentVisionResult.issue_type, lat: pinY + 0.5, lng: pinX - 0.3, status: 'Pending', severity: currentVisionResult.severity_score, locationName: 'Nearby Block A' },
        { id: 'issue-102', type: currentVisionResult.issue_type, lat: pinY - 0.2, lng: pinX + 0.4, status: 'Pending', severity: currentVisionResult.severity_score + 1, locationName: 'Nearby Block B' },
        { id: 'issue-103', type: 'Garbage Overflow', lat: 38.4, lng: 42.2, status: 'Pending', severity: 9, locationName: '45th Oak Avenue North' },
        { id: 'issue-104', type: 'Broken Streetlight', lat: 62.2, lng: 28.5, status: 'In Progress', severity: 5, locationName: 'Pine & Main Lane' },
        { id: 'issue-105', type: 'Water Leakage', lat: 50.1, lng: 50.2, status: 'Pending', severity: 6, locationName: 'Central Sector 1' }
      ];

      const response = await fetch("/api/geo-cluster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueData: currentVisionResult,
          existingReports: mockNearbyIssues
        })
      });

      if (!response.ok) {
        throw new Error(`Geo-Cluster Agent failed with status: ${response.status}`);
      }

      const parsed = await response.json();
      currentClusterResult = parsed;
      setClusterOutput(parsed);

      const t3_end = performance.now();
      const dur3 = ((t3_end - t3) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, cluster: dur3 }));

      setAgentStatus(prev => ({ ...prev, cluster: 'success', priority: 'running' }));
      setActiveStep(4);

    } catch (e) {
      const t3_end = performance.now();
      const dur3 = ((t3_end - t3) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, cluster: dur3 }));
      console.error(e);
      setAgentStatus(prev => ({ ...prev, cluster: 'failed' }));
      setPipelineState('failed');
      setErrorMsg('AI service temporarily unavailable. Please try again.');
      return;
    }

    // --- AGENT 4: Priority Scoring Agent ---
    const t4 = performance.now();
    try {
      const response = await fetch("/api/score-priority", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueData: currentVisionResult,
          validationData: currentValidationResult,
          clusterData: currentClusterResult
        })
      });

      if (!response.ok) {
        throw new Error(`Priority Scoring Agent failed with status: ${response.status}`);
      }

      const parsed = await response.json();
      currentPriorityResult = parsed;
      setPriorityOutput(parsed);

      const t4_end = performance.now();
      const dur4 = ((t4_end - t4) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, priority: dur4 }));

      // Auto-fill priority fields
      if (parsed.urgency_label) {
        setPriority(parsed.urgency_label);
      }
      if (parsed.urgency_score) {
        setSeverityScore(Math.min(10, Math.max(1, Math.round(parsed.urgency_score / 10))));
      }

      setAgentStatus(prev => ({ ...prev, priority: 'success', reporter: 'running' }));
      setActiveStep(5);

    } catch (e) {
      const t4_end = performance.now();
      const dur4 = ((t4_end - t4) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, priority: dur4 }));
      console.error(e);
      setAgentStatus(prev => ({ ...prev, priority: 'failed' }));
      setPipelineState('failed');
      setErrorMsg('AI service temporarily unavailable. Please try again.');
      return;
    }

    // --- AGENT 5: Report Generator Agent ---
    const t5 = performance.now();
    try {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          allData: {
            vision: currentVisionResult,
            validation: currentValidationResult,
            cluster: currentClusterResult,
            priority: currentPriorityResult
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Report Generator Agent failed with status: ${response.status}`);
      }

      const parsed = await response.json();
      currentReporterResult = parsed;
      setReporterOutput(parsed);

      if (parsed.formal_description) {
        setAiDescription(parsed.formal_description);
      }
      if (parsed.recommended_action) {
        setSuggestedAction(parsed.recommended_action);
      }

      const t5_end = performance.now();
      const dur5 = ((t5_end - t5) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, reporter: dur5 }));

      setAgentStatus(prev => ({ ...prev, reporter: 'success' }));
      setPipelineState('success');

      // Submit immediately behind the scenes to sync stats and score, stay on Report screen to show detailed layout
      onSubmitIssue({
        type: issueType,
        severity: Math.min(10, Math.max(1, Math.round((currentPriorityResult?.urgency_score || (currentVisionResult.severity_score * 10)) / 10))),
        aiDescription: parsed.formal_description || currentVisionResult.description,
        userDescription: userDescription,
        priority: currentPriorityResult?.urgency_label || currentVisionResult.priority,
        suggestedAction: parsed.recommended_action || currentVisionResult.suggested_action,
        imageUrl: imagePreview!,
        confidence: currentVisionResult.confidence,
        lat: pinY,
        lng: pinX,
        locationName: locationName || `Sector ${Math.floor(pinX/10) + 1}, Block ${String.fromCharCode(65 + Math.floor(pinY/12))}`,
        
        // Include pipeline details for global state
        isValid: true,
        validationReason: currentValidationResult?.reason,
        isCluster: currentClusterResult?.is_cluster,
        clusterSize: currentClusterResult?.cluster_size,
        clusterType: currentClusterResult?.cluster_type,
        escalationNeeded: currentClusterResult?.escalation_needed,
        clusterMessage: currentClusterResult?.cluster_message,
        urgencyScore: currentPriorityResult?.urgency_score,
        urgencyLabel: currentPriorityResult?.urgency_label,
        estimatedFixDays: currentPriorityResult?.estimated_fix_days,
        scoreBreakdown: currentPriorityResult?.score_breakdown,
        reportTitle: parsed.report_title,
        formalDescription: parsed.formal_description,
        escalationLevel: parsed.escalation_level,
        reportId: parsed.report_id
      }, false, 10); // autoSwitchTab = false, award +10 bonus points!

    } catch (e) {
      const t5_end = performance.now();
      const dur5 = ((t5_end - t5) / 1000).toFixed(1) + 's';
      setAgentTimes(prev => ({ ...prev, reporter: dur5 }));
      console.error(e);
      setAgentStatus(prev => ({ ...prev, reporter: 'failed' }));
      setPipelineState('failed');
      setErrorMsg('AI service temporarily unavailable. Please try again.');
    }
  };

  const handleMiniMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPinX(Math.round(x));
    setPinY(Math.round(y));
    setHasPickedPin(true);
    
    // Auto-fill placeholder location name if empty
    if (!locationName) {
      setLocationName(`Sector ${Math.floor(x/10) + 1}, Block ${String.fromCharCode(65 + Math.floor(y/12))}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!imagePreview) {
      setErrorMsg('Please select or capture a photo of the civic issue.');
      return;
    }

    if (!locationName) {
      setErrorMsg('Please specify the location of the issue.');
      return;
    }

    // Submit the issue manually to App.tsx
    onSubmitIssue({
      type: issueType,
      severity: severityScore,
      aiDescription: aiDescription || 'No description generated.',
      userDescription: userDescription,
      priority: priority,
      suggestedAction: suggestedAction || 'To be assessed by local authorities.',
      imageUrl: imagePreview,
      confidence: confidence,
      lat: pinY, // Use as percentage coordinates
      lng: pinX,
      locationName: locationName
    }, true, 0); // autoSwitchTab = true, manual submission

    // Reset Form
    resetForm();
    setSuccessMsg('Thank you! Civic issue reported successfully.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const resetForm = () => {
    setImagePreview(null);
    setBase64Image(null);
    setIssueType('Other');
    setSeverityScore(5);
    setAiDescription('');
    setUserDescription('');
    setPriority('Medium');
    setSuggestedAction('');
    setConfidence(undefined);
    setLocationName('');
    setHasPickedPin(false);
    setPipelineState('idle');
    setActiveStep(0);
    setAgentStatus({
      vision: 'idle',
      validator: 'idle',
      cluster: 'idle',
      priority: 'idle',
      reporter: 'idle'
    });
    setVisionOutput(null);
    setValidationOutput(null);
    setClusterOutput(null);
    setPriorityOutput(null);
    setReporterOutput(null);
  };

  const isAnalyzing = pipelineState === 'running';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="report-screen">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-850 dark:text-slate-105 flex items-center gap-2">
          <Camera className="w-6 h-6 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          Report Community Issue
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Upload a photo of any community hazard, pothole, or maintenance issue. CivicLens AI will run a 5-agent verification and escalation process instantly.
        </p>
      </div>

      {/* Messages */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-start gap-3 text-red-700 dark:text-red-300 text-sm"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 mt-0.5" />
            <div>
              <p className="font-semibold">Analysis Notice</p>
              <p>{errorMsg}</p>
            </div>
          </motion.div>
        )}

        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-start gap-3 text-emerald-700 dark:text-emerald-300 text-sm"
          >
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-500 mt-0.5" />
            <div>
              <p className="font-semibold">Success</p>
              <p>{successMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PIPELINE IS RUNNING / CRITICAL STATES */}
      {pipelineState !== 'idle' && (
        <div className="bg-slate-900 text-white border border-slate-800 p-5 rounded-xl shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">CivicLens AI Agent Pipeline</span>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
              pipelineState === 'running' 
                ? 'bg-indigo-600 text-white animate-pulse animate-duration-1000' 
                : pipelineState === 'success'
                  ? 'bg-emerald-500 text-slate-950'
                  : pipelineState === 'rejected'
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-800 text-slate-400'
            }`}>
              {pipelineState}
            </span>
          </div>

          {/* Horizontal Stepper */}
          <div className="grid grid-cols-5 gap-1 relative pt-2">
            {/* Step 1: Vision */}
            <div className="flex flex-col items-center text-center space-y-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                agentStatus.vision === 'success'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : agentStatus.vision === 'running'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : agentStatus.vision === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-500'
              }`}>
                {agentStatus.vision === 'success' ? (
                  <Check className="w-4.5 h-4.5" />
                ) : agentStatus.vision === 'running' ? (
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
                ) : agentStatus.vision === 'failed' ? (
                  <X className="w-4.5 h-4.5 text-white" />
                ) : (
                  <Camera className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-300">Vision</span>
                {agentTimes.vision && (
                  <span className="text-[8px] font-mono text-emerald-400 font-medium mt-0.5">{agentTimes.vision}</span>
                )}
              </div>
            </div>

            {/* Step 2: Validator */}
            <div className="flex flex-col items-center text-center space-y-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                agentStatus.validator === 'success'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : agentStatus.validator === 'running'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : agentStatus.validator === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-500'
              }`}>
                {agentStatus.validator === 'success' ? (
                  <Check className="w-4.5 h-4.5" />
                ) : agentStatus.validator === 'running' ? (
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
                ) : agentStatus.validator === 'failed' ? (
                  <X className="w-4.5 h-4.5 text-white" />
                ) : (
                  <CheckCircle className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-300">Validator</span>
                {agentTimes.validator && (
                  <span className="text-[8px] font-mono text-emerald-400 font-medium mt-0.5">{agentTimes.validator}</span>
                )}
              </div>
            </div>

            {/* Step 3: Cluster */}
            <div className="flex flex-col items-center text-center space-y-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                agentStatus.cluster === 'success'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : agentStatus.cluster === 'running'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : agentStatus.cluster === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-500'
              }`}>
                {agentStatus.cluster === 'success' ? (
                  <Check className="w-4.5 h-4.5" />
                ) : agentStatus.cluster === 'running' ? (
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
                ) : agentStatus.cluster === 'failed' ? (
                  <X className="w-4.5 h-4.5 text-white" />
                ) : (
                  <MapPin className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-300">Cluster</span>
                {agentTimes.cluster && (
                  <span className="text-[8px] font-mono text-emerald-400 font-medium mt-0.5">{agentTimes.cluster}</span>
                )}
              </div>
            </div>

            {/* Step 4: Priority */}
            <div className="flex flex-col items-center text-center space-y-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                agentStatus.priority === 'success'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : agentStatus.priority === 'running'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : agentStatus.priority === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-500'
              }`}>
                {agentStatus.priority === 'success' ? (
                  <Check className="w-4.5 h-4.5" />
                ) : agentStatus.priority === 'running' ? (
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
                ) : agentStatus.priority === 'failed' ? (
                  <X className="w-4.5 h-4.5 text-white" />
                ) : (
                  <Zap className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-300">Priority</span>
                {agentTimes.priority && (
                  <span className="text-[8px] font-mono text-emerald-400 font-medium mt-0.5">{agentTimes.priority}</span>
                )}
              </div>
            </div>

            {/* Step 5: Reporter */}
            <div className="flex flex-col items-center text-center space-y-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                agentStatus.reporter === 'success'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : agentStatus.reporter === 'running'
                    ? 'bg-indigo-600 text-white animate-pulse'
                    : agentStatus.reporter === 'failed'
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-500'
              }`}>
                {agentStatus.reporter === 'success' ? (
                  <Check className="w-4.5 h-4.5" />
                ) : agentStatus.reporter === 'running' ? (
                  <RefreshCw className="w-4.5 h-4.5 animate-spin text-white" />
                ) : agentStatus.reporter === 'failed' ? (
                  <X className="w-4.5 h-4.5 text-white" />
                ) : (
                  <FileText className="w-4.5 h-4.5" />
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold uppercase tracking-wide text-slate-300">Reporter</span>
                {agentTimes.reporter && (
                  <span className="text-[8px] font-mono text-emerald-400 font-medium mt-0.5">{agentTimes.reporter}</span>
                )}
              </div>
            </div>

            {/* Background Connecting Lines */}
            <div className="absolute top-[26px] left-[10%] right-[10%] h-[2px] bg-slate-800 -z-0">
              <div 
                className="h-full bg-emerald-500 transition-all duration-500" 
                style={{ 
                  width: `${
                    agentStatus.reporter === 'success' ? '100%' :
                    agentStatus.priority === 'success' ? '75%' :
                    agentStatus.cluster === 'success' ? '50%' :
                    agentStatus.validator === 'success' ? '25%' :
                    agentStatus.vision === 'success' ? '12.5%' : '0%'
                  }` 
                }} 
              />
            </div>
          </div>

          {/* Live Agent Terminal Console Logs */}
          <div className="p-3 bg-black rounded-lg font-mono text-[10px] text-indigo-400 space-y-1 border border-slate-800 h-28 overflow-y-auto">
            {pipelineState === 'running' && (
              <div className="flex items-center gap-1.5 text-slate-400 animate-pulse pb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span>Active Agent: Step {activeStep}/5 Processing...</span>
              </div>
            )}
            {agentStatus.vision !== 'idle' && (
              <p className={agentStatus.vision === 'running' ? 'text-indigo-400' : 'text-emerald-400'}>
                &gt; [VisionAgent]: {
                  agentStatus.vision === 'running' ? 'Analyzing image structures via Gemini Vision...' :
                  agentStatus.vision === 'success' ? `Success! Classified as ${visionOutput?.issue_type} (Severity: ${visionOutput?.severity_score}/10, Confidence: ${visionOutput?.confidence}%)` :
                  'Failed image analysis.'
                }
              </p>
            )}
            {agentStatus.validator !== 'idle' && (
              <p className={agentStatus.validator === 'running' ? 'text-indigo-400' : validationOutput?.is_valid ? 'text-emerald-400' : 'text-red-400'}>
                &gt; [ValidatorAgent]: {
                  agentStatus.validator === 'running' ? 'Validating civic authenticity & filtering spam...' :
                  agentStatus.validator === 'success' 
                    ? validationOutput?.is_valid 
                      ? `Success! Valid civic issue. Confidence: ${validationOutput?.confidence}%. Reason: ${validationOutput?.reason}`
                      : `Spam/Invalid Detected! Rejection Reason: ${validationOutput?.reason}`
                    : 'Failed validation check.'
                }
              </p>
            )}
            {agentStatus.cluster !== 'idle' && (
              <p className={agentStatus.cluster === 'running' ? 'text-indigo-400' : 'text-emerald-400'}>
                &gt; [ClusterAgent]: {
                  agentStatus.cluster === 'running' ? 'Calculating geographical coordinates & looking up duplicate reports nearby...' :
                  agentStatus.cluster === 'success' ? `Result: ${clusterOutput?.is_cluster ? `Duplicate cluster detected (Size: ${clusterOutput?.cluster_size}). Message: ${clusterOutput?.cluster_message}` : 'No duplicate clusters. Unique submission.'}` :
                  'Failed geo-clustering check.'
                }
              </p>
            )}
            {agentStatus.priority !== 'idle' && (
              <p className={agentStatus.priority === 'running' ? 'text-indigo-400' : 'text-emerald-400'}>
                &gt; [PriorityAgent]: {
                  agentStatus.priority === 'running' ? 'Processing multi-weighted signals for urgency coefficient...' :
                  agentStatus.priority === 'success' ? `Success! Final Urgency: ${priorityOutput?.urgency_score}/100 [${priorityOutput?.urgency_label}]. ETA repair: ${priorityOutput?.estimated_fix_days} days` :
                  'Failed priority score calculation.'
                }
              </p>
            )}
            {agentStatus.reporter !== 'idle' && (
              <p className={agentStatus.reporter === 'running' ? 'text-indigo-400' : 'text-emerald-400'}>
                &gt; [ReporterAgent]: {
                  agentStatus.reporter === 'running' ? 'Compiling formal municipal ticket & formatting escalation documents...' :
                  agentStatus.reporter === 'success' ? `Completed! Report ID: ${reporterOutput?.report_id} generated. Title: "${reporterOutput?.report_title}"` :
                  'Failed report compilation.'
                }
              </p>
            )}
          </div>

          {/* Validation Rejection Card */}
          {pipelineState === 'rejected' && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-950/50 border border-red-800 p-4 rounded-lg flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <h4 className="font-bold text-red-400 uppercase tracking-wide">Validation Rejected</h4>
                <p className="text-red-200">
                  This doesn't appear to be a civic issue. Reason: <strong>{validationOutput?.reason || validationOutput?.rejected_reason}</strong>
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-2.5 px-3 py-1 bg-red-800 hover:bg-red-700 font-bold rounded text-[10px] uppercase tracking-wider text-white transition-colors"
                >
                  Reset & Retry
                </button>
              </div>
            </motion.div>
          )}

          {/* Cluster Warning Banner */}
          {clusterOutput?.escalation_needed && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-950/50 border border-amber-800/80 p-3.5 rounded-lg flex items-start gap-3"
            >
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs">
                <h4 className="font-bold text-amber-400 uppercase tracking-wide text-[10px]">⚠️ Cluster Alert</h4>
                <p className="text-amber-200 text-[11px] leading-relaxed">
                  {clusterOutput.cluster_message}
                </p>
              </div>
            </motion.div>
          )}

          {/* SUCCESS "REPORT GENERATED ✅" CARD */}
          {pipelineState === 'success' && reporterOutput && (
            <motion.div 
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-950 border border-emerald-500/30 p-5 rounded-lg space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <CheckCircle className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">Report Generated ✅</h4>
                    <p className="text-[10px] text-slate-400">Formal Municipal Docket Created</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-2 py-1 rounded">
                    ID: {reporterOutput.report_id}
                  </span>
                </div>
              </div>

              {/* Bento Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Docket Title</span>
                  <p className="text-slate-200 font-semibold leading-snug">{reporterOutput.report_title}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Escalation Status</span>
                  <p className="text-amber-400 font-semibold">{reporterOutput.escalation_level}</p>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Formal Description</span>
                  <p className="text-slate-300 text-[11px] leading-relaxed bg-slate-900/60 p-3 rounded border border-slate-850">{reporterOutput.formal_description}</p>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" /> Recommended crew response
                  </span>
                  <p className="text-indigo-200 text-[11px] leading-relaxed italic bg-indigo-950/20 p-2.5 rounded border border-indigo-900/20">
                    {reporterOutput.recommended_action}
                  </p>
                </div>
              </div>

              {/* Priority Breakdown Indicator */}
              {priorityOutput && (
                <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-md space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                    <span>Multi-Agent Priority Breakdown</span>
                    <span className="text-indigo-400">Total Score: {priorityOutput.urgency_score}/100 [{priorityOutput.urgency_label}]</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-[9px] font-mono">
                    <div className="bg-slate-850 p-1.5 rounded">
                      <p className="text-slate-400 uppercase text-[8px]">Severity</p>
                      <p className="text-slate-200 font-bold mt-0.5">{priorityOutput.score_breakdown?.severity_weight || 0}</p>
                    </div>
                    <div className="bg-slate-850 p-1.5 rounded">
                      <p className="text-slate-400 uppercase text-[8px]">Cluster</p>
                      <p className="text-slate-200 font-bold mt-0.5">{priorityOutput.score_breakdown?.cluster_weight || 0}</p>
                    </div>
                    <div className="bg-slate-850 p-1.5 rounded">
                      <p className="text-slate-400 uppercase text-[8px]">Danger</p>
                      <p className="text-slate-200 font-bold mt-0.5">{priorityOutput.score_breakdown?.danger_weight || 0}</p>
                    </div>
                    <div className="bg-slate-850 p-1.5 rounded">
                      <p className="text-slate-400 uppercase text-[8px]">Exposure</p>
                      <p className="text-slate-200 font-bold mt-0.5">{priorityOutput.score_breakdown?.time_weight || 0}</p>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 justify-center pt-1 font-sans">
                    <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                    <span>Estimated municipal fix timeframe: <strong>{priorityOutput.estimated_fix_days} days</strong></span>
                  </div>
                </div>
              )}

              {/* Gamification Success Banner */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-md flex items-center justify-between text-xs text-emerald-400">
                <span className="flex items-center gap-1.5 font-bold">
                  <Sparkles className="w-4 h-4" /> Gamification points unlocked!
                </span>
                <span className="font-extrabold bg-emerald-500/20 px-2.5 py-0.5 rounded-full text-[11px]">
                  +160 Points (+10 Bonus)
                </span>
              </div>

              {/* Active buttons */}
              <div className="flex gap-3 pt-2">
                {onViewMap && (
                  <button
                    type="button"
                    onClick={onViewMap}
                    className="flex-1 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" /> View pin on map
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" /> File another issue
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* RENDER NORMAL FORM IF PIPELINE IS NOT ACTIVE / NOT COMPLETED */}
      {(pipelineState === 'idle' || pipelineState === 'failed') && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Image Area */}
          <div className="md:col-span-5 space-y-6">
            <div 
              className={`relative aspect-4/3 rounded-xl border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all duration-200 bg-white dark:bg-slate-800/50 cursor-pointer ${
                isDragActive 
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' 
                  : imagePreview 
                    ? 'border-slate-300 dark:border-slate-700' 
                    : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <>
                  <img 
                    src={imagePreview} 
                    alt="Issue preview" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="p-2.5 bg-white text-slate-800 rounded-md shadow hover:bg-slate-100 font-medium text-xs flex items-center gap-1.5"
                    >
                      <Upload className="w-4 h-4" /> Change Photo
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-6 text-center space-y-3 pointer-events-none">
                  <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      Drag photo here or click to upload
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Supports JPG, PNG or WebP images
                    </p>
                  </div>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>

            {/* Quick Demo Presets */}
            <div className="p-4 bg-slate-100 dark:bg-slate-800/30 rounded-xl space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                Don't have a photo? Try a Demo Preset:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_IMAGES.map((demo) => (
                  <button
                    key={demo.name}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => loadDemoImage(demo.url)}
                    className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 hover:border-indigo-300 dark:hover:border-indigo-500 text-slate-600 dark:text-slate-300 transition-colors truncate"
                  >
                    {demo.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Analyze Button */}
            <button
              type="button"
              disabled={isAnalyzing || !imagePreview}
              onClick={runPipeline}
              className={`w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-150 ${
                isAnalyzing 
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 cursor-not-allowed'
                  : imagePreview
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-150'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Analyzing your photo...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analyze with AI</span>
                </>
              )}
            </button>


          </div>

          {/* Right Column: Fields Area */}
          <div className="md:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm space-y-5">
              <h3 className="text-lg font-bold text-slate-850 dark:text-slate-105 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <Sliders className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Issue Details
              </h3>

              {/* AI Analysis Result Indicator */}
              {confidence !== undefined && (
                <div className="bg-indigo-50 dark:bg-indigo-950/30 px-3.5 py-2.5 rounded-lg flex items-center justify-between text-xs text-indigo-800 dark:text-indigo-300">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Gemini Vision analysis applied
                  </span>
                  <span className="font-semibold bg-indigo-100 dark:bg-indigo-900/60 px-2 py-0.5 rounded-full">
                    Confidence: {confidence}%
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Issue Type */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Issue Type
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value as IssueType)}
                    className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-105 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all"
                  >
                    <option value="Pothole">Pothole</option>
                    <option value="Broken Streetlight">Broken Streetlight</option>
                    <option value="Water Leakage">Water Leakage</option>
                    <option value="Garbage Overflow">Garbage Overflow</option>
                    <option value="Damaged Footpath">Damaged Footpath</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Suggested Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PriorityType)}
                    className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-105 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">Critical Priority</option>
                  </select>
                </div>
              </div>

              {/* Severity Score Slider */}
              <div className="flex flex-col gap-2 bg-slate-50 dark:bg-slate-950 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Severity Score (1-10)
                  </label>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    severityScore >= 8 
                      ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300' 
                      : severityScore >= 5 
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300' 
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  }`}>
                    Score: {severityScore}/10
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={severityScore}
                  onChange={(e) => setSeverityScore(parseInt(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 uppercase font-semibold">
                  <span>1 - Negligible</span>
                  <span>5 - Moderate</span>
                  <span>10 - Catastrophic</span>
                </div>
              </div>

              {/* AI Generated Description */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    AI Generated Description
                  </label>
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <textarea
                  value={aiDescription}
                  onChange={(e) => setAiDescription(e.target.value)}
                  placeholder="Analyze an image or type a high-level summary..."
                  className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-105 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all h-16 resize-none"
                />
              </div>

              {/* Suggested Action */}
              {suggestedAction && (
                <div className="flex flex-col gap-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" /> Suggested Action for Authorities
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic">{suggestedAction}</p>
                </div>
              )}

              {/* User Custom Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" /> Additional Details (Your Observations)
                </label>
                <textarea
                  value={userDescription}
                  onChange={(e) => setUserDescription(e.target.value)}
                  placeholder="Mention any surrounding landmarks, how long it has been here, or other helpful context..."
                  className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-105 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all h-20 resize-y"
                />
              </div>

              {/* Location Picking */}
              <div className="space-y-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Street Address / Landmark Name
                  </label>
                  <input
                    type="text"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. 102 Pine Street corner, next to Star Cafe"
                    className="px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-850 dark:text-slate-105 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all"
                  />
                </div>

                {/* Map coordinates picker */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Tap to Pin exact spot on Map Grid:
                  </span>
                  <div 
                    onClick={handleMiniMapClick}
                    className="relative aspect-[16/7] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 cursor-crosshair bg-slate-100 dark:bg-slate-950 select-none"
                    style={{
                      backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                      backgroundSize: '16px 16px'
                    }}
                  >
                    {/* Subtle Grid map look */}
                    <div className="absolute inset-0 opacity-20 bg-gradient-to-tr from-indigo-500/20 to-indigo-700/10" />
                    
                    {/* Simple water body line / road lines placeholder */}
                    <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M 0 50 Q 150 150 300 50 T 600 50" fill="none" stroke="#4f46e5" strokeWidth="8" />
                      <line x1="100" y1="0" x2="100" y2="200" stroke="#94a3b8" strokeWidth="2" />
                      <line x1="350" y1="0" x2="350" y2="200" stroke="#94a3b8" strokeWidth="2" />
                      <line x1="0" y1="80" x2="600" y2="80" stroke="#94a3b8" strokeWidth="2" />
                    </svg>

                    {/* Marker Pin */}
                    <div 
                      className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none transition-all duration-200"
                      style={{ left: `${pinX}%`, top: `${pinY}%` }}
                    >
                      <div className="bg-indigo-600 text-white p-1 rounded-full shadow-lg border border-white">
                        <MapPin className="w-4 h-4 fill-white text-indigo-600 animate-bounce" />
                      </div>
                      <div className="w-1.5 h-1.5 bg-indigo-700 rounded-full mt-[-2px] shadow-sm" />
                    </div>

                    {/* Instructions */}
                    {!hasPickedPin && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/5 pointer-events-none text-center p-4">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-white/95 dark:bg-slate-800/95 px-2.5 py-1.5 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Tap on this mini map to drop a pin
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 px-1 font-mono">
                    <span>Coordinates: Grid (X: {pinX}%, Y: {pinY}%)</span>
                    {hasPickedPin && <span className="text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wide text-[9px]">Location pin locked</span>}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md hover:shadow-indigo-500/10 transition-all text-sm tracking-widest uppercase flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Submit Official Report
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
