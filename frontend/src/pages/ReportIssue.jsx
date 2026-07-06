import React, { useState } from 'react'
import { 
  ChevronRight, 
  ChevronLeft, 
  Send, 
  CheckCircle2, 
  MapPin, 
  Sparkles, 
  UploadCloud, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Textarea } from '../components/ui/Textarea'
import { Label } from '../components/ui/Label'
import { Select } from '../components/ui/Select'
import MapView from '../components/MapView'
import { addMockReport } from '../utils/mockData'
import { API_BASE_URL } from '../config'

export default function ReportIssue({ isDemoMode }) {
  const [step, setStep] = useState(1)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Infrastructure')
  const [selectedPosition, setSelectedPosition] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [address, setAddress] = useState('')
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [mapCenter, setMapCenter] = useState([16.5062, 80.6480]) 

  const handleLocationSelect = (lat, lng) => {
    setSelectedPosition({ lat, lng })
    setMapCenter([lat, lng])
  }

  const geocodeAddress = async () => {
    if (!address.trim()) return
    setIsGeocoding(true)
    setErrorMessage('')
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`)
      if (response.ok) {
        const data = await response.json()
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat)
          const lon = parseFloat(data[0].lon)
          setSelectedPosition({ lat, lng: lon })
          setMapCenter([lat, lon])
          setErrorMessage('')
        } else {
          setErrorMessage("Address not found. Please try a more specific search term or click on the map manually.")
        }
      } else {
        setErrorMessage("Geocoding service currently unavailable. Please click on the map to pin manually.")
      }
    } catch (err) {
      console.error(err)
      setErrorMessage("Error searching for location. Please verify your connection or click on the map to pin manually.")
    } finally {
      setIsGeocoding(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const nextStep = () => {
    if (step === 1 && !description.trim()) {
      setErrorMessage("Please describe the issue before continuing.")
      return
    }
    setErrorMessage('')
    setStep(prev => prev + 1)
  }

  const prevStep = () => {
    setErrorMessage('')
    setStep(prev => prev - 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedPosition) {
      setErrorMessage("Please pin the location of the incident on the map.")
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')

    const formData = new FormData()
    formData.append('description', description)
    formData.append('latitude', selectedPosition.lat)
    formData.append('longitude', selectedPosition.lng)
    formData.append('address', address)
    
    if (imageFile) {
      formData.append('image', imageFile)
    }

    if (isDemoMode) {
      setTimeout(() => {
        try {
          const data = addMockReport(formData)
          setSubmitResult(data)
          setStep(4) 
        } catch (error) {
          setErrorMessage(error.message)
        } finally {
          setIsSubmitting(false)
        }
      }, 800)
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/reports`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Failed to submit report. Please verify connection to backend.')
      }

      const data = await response.json()
      setSubmitResult(data)
      setStep(4) 
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setDescription('')
    setCategory('Infrastructure')
    setSelectedPosition(null)
    setImageFile(null)
    setImagePreview(null)
    setSubmitResult(null)
    setAddress('')
    setMapCenter([16.5062, 80.6480])
    setStep(1)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white flex items-center gap-2">
          🌍 Report a Civic Issue
        </h1>
        <p className="text-sm text-slate-400">
          File a request with coordinate mapping. Our local Gemini intelligence will auto-assess urgency.
        </p>
      </div>

      {errorMessage && (
        <div className="bg-priority-high/15 border border-priority-high/30 rounded-lg p-4 text-xs text-priority-high flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {step < 4 && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { n: 1, label: "Issue Details" },
            { n: 2, label: "Pin Location" },
            { n: 3, label: "Attach Photo" }
          ].map((s) => (
            <div 
              key={s.n} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step >= s.n ? 'bg-accent-primary shadow-glow' : 'bg-border/60'
              }`}
            />
          ))}
        </div>
      )}

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Description and Category</CardTitle>
            <CardDescription>Explain what the issue is, what needs fixing, and the general category.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="desc">Describe the issue in detail</Label>
              <Textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Examples: 'Large pothole on the right lane of 4th Street causing traffic backups' or 'Garbage dumpster overflowing attracting rodents near the residential complex'."
                className="h-32"
              />
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button onClick={nextStep}>
              Next Step
              <ChevronRight className="w-4 h-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Map Location Mapping</CardTitle>
            <CardDescription>Type the address to geocode it or select the location by clicking on the map below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address-search">Search Address or Landmark (e.g., "Benz Circle, Vijayawada")</Label>
              <div className="flex gap-2">
                <Input
                  id="address-search"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter street, area, or landmark..."
                  className="flex-1 bg-background/90"
                />
                <Button 
                  type="button" 
                  onClick={geocodeAddress} 
                  disabled={isGeocoding || !address.trim()}
                  variant="secondary"
                  className="min-w-[130px]"
                >
                  {isGeocoding ? "Searching..." : "Locate on Map"}
                </Button>
              </div>
            </div>
            
            <div className="h-96 rounded-xl overflow-hidden border border-border">
              <MapView 
                isSelectionMode={true}
                center={mapCenter}
                selectedPosition={selectedPosition}
                onLocationSelect={handleLocationSelect}
              />
            </div>
            {selectedPosition && (
              <div className="grid grid-cols-2 gap-4 text-xs bg-background/50 border border-border rounded-lg p-3 text-slate-300">
                <div>
                  <span className="font-semibold text-slate-400">LATITUDE:</span> {selectedPosition.lat.toFixed(6)}
                </div>
                <div>
                  <span className="font-semibold text-slate-400">LONGITUDE:</span> {selectedPosition.lng.toFixed(6)}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="justify-between">
            <Button variant="secondary" onClick={prevStep}>
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>
            <Button onClick={nextStep} disabled={!selectedPosition}>
              Next Step
              <ChevronRight className="w-4 h-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Attach Photo & Submit</CardTitle>
            <CardDescription>Optional: Upload an image of the incident for visual analysis by the AI Engine.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-accent-primary/60 rounded-xl p-8 transition-all relative cursor-pointer bg-card/10">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
              <p className="text-xs text-slate-300 font-medium">Click or Drag & Drop photo here</p>
              <p className="text-[10px] text-slate-500 mt-1">Accepts JPEG, PNG up to 5MB</p>
            </div>
            
            {imagePreview && (
              <div className="relative w-full max-h-48 rounded-lg overflow-hidden border border-border">
                <img 
                  src={imagePreview} 
                  alt="Incident Preview" 
                  className="w-full h-48 object-cover"
                />
              </div>
            )}
          </CardContent>
          <CardFooter className="justify-between">
            <Button variant="secondary" onClick={prevStep} disabled={isSubmitting}>
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting} variant="primary">
              {isSubmitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Analyzing & Indexing...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Civic Report
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      )}

      {step === 4 && submitResult && (
        <Card className="border border-emerald-500/20 shadow-glow_success bg-card/65 animate-scale-in">
          <CardHeader className="text-center pb-2">
            <div className="w-12 h-12 rounded-full bg-priority-low/10 flex items-center justify-center border border-priority-low/30 mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6 text-priority-low" />
            </div>
            <CardTitle className="text-white text-xl">Incident Cataloged Successfully!</CardTitle>
            <CardDescription>
              Report has been registered in the PostGIS spatial matrix under ID #{submitResult.id}.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-5 pt-4">
            
            <div className="bg-background/90 border border-border rounded-xl p-4 space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-border/60">
                <div>
                  <p className="text-[10px] font-bold text-accent-primary uppercase tracking-wider">AI ASSESSED TITLE</p>
                  <h4 className="text-slate-100 font-semibold text-sm mt-0.5">{submitResult.title}</h4>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Priority</span>
                  <span 
                    className="text-xs uppercase font-extrabold px-2.5 py-0.5 rounded text-white inline-block mt-0.5 shadow-sm"
                    style={{
                      backgroundColor: 
                        submitResult.priority === 'Critical' ? '#d946ef' :
                        submitResult.priority === 'High' ? '#ef4444' :
                        submitResult.priority === 'Medium' ? '#f59e0b' : '#10b981'
                    }}
                  >
                    {submitResult.priority}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Assessed Category</span>
                  <span className="text-xs font-semibold text-slate-200 mt-1 block">
                    📁 {submitResult.category}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Clustering Density</span>
                  <span className="text-xs font-semibold text-slate-200 mt-1 block">
                    📍 {submitResult.ai_analysis?.density_cluster_count ?? 0} adjacent reports within 500m
                  </span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-1">
                  <span>AI BASE SEVERITY SCORE</span>
                  <span className="text-accent-secondary">{submitResult.ai_analysis?.ai_severity_base?.toFixed(1) ?? 0}/100</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-accent-secondary h-full rounded-full transition-all duration-500"
                    style={{ width: `${submitResult.ai_analysis?.ai_severity_base ?? 0}%` }}
                  />
                </div>
              </div>

              {submitResult.ai_analysis?.extracted_tags?.length > 0 && (
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tags Extracted</span>
                  <div className="flex flex-wrap gap-1.5">
                    {submitResult.ai_analysis.extracted_tags.map((tag, idx) => (
                      <span 
                        key={idx} 
                        className="text-[10px] bg-slate-800 border border-border text-slate-300 px-2 py-0.5 rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {submitResult.ai_analysis?.mitigation_steps && (
              <div className="bg-accent-primary/10 border border-accent-primary/30 rounded-xl p-4 flex gap-3 items-start">
                <ShieldCheck className="w-5 h-5 text-accent-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-bold text-accent-primary uppercase tracking-wider">AI MITIGATION PLAN</p>
                  <p className="text-xs text-slate-200 mt-1 italic leading-relaxed">
                    "{submitResult.ai_analysis.mitigation_steps}"
                  </p>
                </div>
              </div>
            )}

          </CardContent>

          <CardFooter className="justify-center">
            <Button onClick={resetForm} className="px-6">
              File Another Report
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  )
}
