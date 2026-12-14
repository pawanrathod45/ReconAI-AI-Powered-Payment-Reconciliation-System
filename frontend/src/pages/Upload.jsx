import { useState } from 'react'
import { Database, Download, Loader2 } from 'lucide-react'
import FileUpload from '../components/FileUpload'
import {
  uploadTransactions,
  uploadSettlements,
  generateSampleData,
  exportReport,
  downloadSampleTransactions,
  downloadSampleSettlements,
} from '../services/api'

function triggerBlobDownload(blobData, filename) {
  const blob = new Blob([blobData], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.parentNode.removeChild(link)
  window.URL.revokeObjectURL(url)
}

export default function Upload() {
  const [txnUploading, setTxnUploading] = useState(false)
  const [setUploading, setSetUploading] = useState(false)
  const [txnResult, setTxnResult] = useState(null)
  const [setResult, setSetResult] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [genResult, setGenResult] = useState(null)
  const [downloadingKey, setDownloadingKey] = useState(null)

  const handleTxnUpload = async (file) => {
    setTxnUploading(true)
    setTxnResult(null)
    try {
      const res = await uploadTransactions(file)
      if (!res.data.success) {
        setTxnResult({
          success: false,
          message: res.data.message || 'Validation failed',
          errors: res.data.errors || [],
        })
      } else {
        setTxnResult({
          success: true,
          message: `Successfully uploaded ${res.data.count} transactions`,
          errors: res.data.errors || [],
        })
      }
    } catch (err) {
      const data = err.response?.data
      setTxnResult({
        success: false,
        message: data?.message || 'Upload failed',
        errors: data?.errors || [err.message],
      })
    } finally {
      setTxnUploading(false)
    }
  }

  const handleSetUpload = async (file) => {
    setSetUploading(true)
    setSetResult(null)
    try {
      const res = await uploadSettlements(file)
      if (!res.data.success) {
        setSetResult({
          success: false,
          message: res.data.message || 'Validation failed',
          errors: res.data.errors || [],
        })
      } else {
        setSetResult({
          success: true,
          message: `Successfully uploaded ${res.data.count} settlements`,
          errors: res.data.errors || [],
        })
      }
    } catch (err) {
      const data = err.response?.data
      setSetResult({
        success: false,
        message: data?.message || 'Upload failed',
        errors: data?.errors || [err.message],
      })
    } finally {
      setSetUploading(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setGenResult(null)
    try {
      const res = await generateSampleData()
      setGenResult({
        success: true,
        message: `Generated ${res.data.transaction_count} transactions and ${res.data.settlement_count} settlements and completed reconciliation.`,
      })
    } catch (err) {
      setGenResult({ success: false, message: err.response?.data?.message || 'Generation failed' })
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async (key, fetcher, filename) => {
    setDownloadingKey(key)
    try {
      const res = await fetcher()
      triggerBlobDownload(res.data, filename)
    } catch (err) {
      setGenResult({ success: false, message: `Failed to download ${filename}` })
    } finally {
      setDownloadingKey(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Upload Data</h2>
        <p className="text-sm text-gray-500 mt-1">
          Upload transaction and settlement CSV files to begin reconciliation.
        </p>
      </div>

      {/* Upload panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FileUpload
          label="Transaction CSV"
          onUpload={handleTxnUpload}
          uploading={txnUploading}
          result={txnResult}
        />
        <FileUpload
          label="Settlement CSV"
          onUpload={handleSetUpload}
          uploading={setUploading}
          result={setResult}
        />
      </div>

      {/* Sample data section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">Or Generate Sample Data</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Create deterministic sample transactions and settlements (seed 42) covering all 4 mandatory discrepancy types.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-5 py-2 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-900 disabled:opacity-60 flex items-center gap-2 shrink-0"
          >
            {generating ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
            {generating ? 'Generating...' : 'Generate Sample Data'}
          </button>
        </div>

        {genResult && (
          <div
            className={`mt-3 rounded-lg px-3 py-2 text-sm ${
              genResult.success ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {genResult.message}
          </div>
        )}
      </div>

      {/* Template & Sample CSV download links */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-1">CSV Templates & Sample Datasets</h3>
        <p className="text-xs text-gray-500 mb-3">
          Download empty CSV schema templates or the full generated sample datasets for testing.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleDownload('txn_tpl', () => exportReport('csv', 'transactions_template'), 'transactions_template.csv')}
            disabled={downloadingKey === 'txn_tpl'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
          >
            <Download size={14} />
            Transaction Template
          </button>
          <button
            type="button"
            onClick={() => handleDownload('stl_tpl', () => exportReport('csv', 'settlements_template'), 'settlements_template.csv')}
            disabled={downloadingKey === 'stl_tpl'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
          >
            <Download size={14} />
            Settlement Template
          </button>
          <button
            type="button"
            onClick={() => handleDownload('sample_txn', downloadSampleTransactions, 'sample_transactions.csv')}
            disabled={downloadingKey === 'sample_txn'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            <Download size={14} />
            Sample Transactions CSV
          </button>
          <button
            type="button"
            onClick={() => handleDownload('sample_stl', downloadSampleSettlements, 'sample_settlements.csv')}
            disabled={downloadingKey === 'sample_stl'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            <Download size={14} />
            Sample Settlements CSV
          </button>
        </div>
      </div>
    </div>
  )
}
