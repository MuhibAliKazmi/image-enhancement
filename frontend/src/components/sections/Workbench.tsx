import { useEffect, useState } from 'react'

import {
  DEFAULT_ENHANCEMENT_PARAMS,
  ENHANCEMENT_METHODS,
} from '../../data/methods'
import { useEnhancement } from '../../hooks/useEnhancement'
import { useImageUpload } from '../../hooks/useImageUpload'
import type {
  EnhancementParams,
  EnhancementResult,
  MethodId,
} from '../../types/enhancement'
import { AllMethodsComparison } from '../workbench/AllMethodsComparison'
import { ComparisonSlider } from '../workbench/ComparisonSlider'
import { DownloadButton } from '../workbench/DownloadButton'
import { HistogramChart } from '../workbench/HistogramChart'
import { ImageUploader } from '../workbench/ImageUploader'
import { MethodSelector } from '../workbench/MethodSelector'
import { ParameterControls } from '../workbench/ParameterControls'
import { StatsComparison } from '../workbench/StatsComparison'
import { SectionHeading } from '../ui/SectionHeading'
import { CompareIcon } from '../ui/icons'
import styles from './Workbench.module.css'

function shortMethodName(method: MethodId): string {
  return ENHANCEMENT_METHODS.find((item) => item.id === method)?.name ?? method
}

function describeParams(result: EnhancementResult): string {
  if (result.method.id === 'linear') {
    return `offset +${result.method.params.beta}`
  }
  if (result.method.id === 'clahe') {
    const tile = result.method.params.tileGridSize
    return `clip ${result.method.params.clipLimit} · ${tile}×${tile} tiles`
  }
  return 'global CDF'
}

function EmptyStage() {
  return (
    <div className={styles.emptyStage}>
      <span className={styles.emptyGlyph} aria-hidden="true">
        <CompareIcon width={22} height={22} />
      </span>
      <h3>Nothing to inspect yet</h3>
      <p>
        Upload an image to see a full preview here. Enhanced results and the
        before / after comparison will occupy this space.
      </p>
    </div>
  )
}

function OriginalStage({
  url,
  filename,
  isProcessing,
  methodName,
}: {
  url: string
  filename: string
  isProcessing: boolean
  methodName: string
}) {
  return (
    <div className={styles.stageFrame}>
      <div className={styles.stageHeader}>
        <span className={styles.stageLabel}>
          {isProcessing ? 'Processing' : 'Original'}
        </span>
        <span className={styles.stageFilename} title={filename}>
          {filename}
        </span>
      </div>
      <div className={styles.imageWrap}>
        <img src={url} alt={`Original preview: ${filename}`} />
        {isProcessing ? (
          <div
            className={styles.processingOverlay}
            role="status"
            aria-live="polite"
          >
            <span className={styles.spinner} aria-hidden="true" />
            <span>Enhancing with {methodName}…</span>
          </div>
        ) : null}
      </div>
      <p className={styles.stageFooter}>
        {isProcessing
          ? 'Contacting the local Python API'
          : 'Choose a method and run the enhancement.'}
      </p>
    </div>
  )
}

function ResultStage({ result }: { result: EnhancementResult }) {
  const { original, enhanced, method } = result
  const contrastDelta =
    original.stats.stdDev > 0
      ? ((enhanced.stats.stdDev - original.stats.stdDev) /
          original.stats.stdDev) *
        100
      : 0
  const methodName = shortMethodName(method.id)

  return (
    <div className={styles.stageFrame}>
      <div className={styles.stageHeader}>
        <span className={styles.stageLabel}>Compare</span>
        <span className={styles.resultMeta}>
          <span className={styles.delta}>
            {contrastDelta >= 0 ? '+' : ''}
            {contrastDelta.toFixed(1)}% contrast
          </span>
          <span className={styles.stageFilename}>{methodName}</span>
        </span>
      </div>

      <div className={styles.compareWrap}>
        <ComparisonSlider
          originalSrc={original.image}
          enhancedSrc={enhanced.image}
          width={result.source.width}
          height={result.source.height}
        />
      </div>

      <div className={styles.resultFooter}>
        <div className={styles.resultActions}>
          <p className={styles.resultLine}>
            <span>
              {result.source.width} × {result.source.height} px
            </span>
            <span>{describeParams(result)}</span>
            <span>{result.elapsedMs.toFixed(1)} ms</span>
            {result.source.resized ? <span>resized to 1600 px</span> : null}
          </p>
          <DownloadButton
            dataUrl={enhanced.image}
            sourceFilename={result.source.filename}
            method={method.id}
          />
        </div>
        <StatsComparison
          original={original.stats}
          enhanced={enhanced.stats}
        />
        <HistogramChart
          original={original.histogram ?? []}
          enhanced={enhanced.histogram ?? []}
        />
        <AllMethodsComparison
          entries={result.allMethods ?? []}
          sourceFilename={result.source.filename}
        />
      </div>
    </div>
  )
}

export function Workbench() {
  const { image, error: uploadError, selectFile, clear } = useImageUpload()
  const [method, setMethod] = useState<MethodId>('clahe')
  const [params, setParams] = useState<EnhancementParams>(
    DEFAULT_ENHANCEMENT_PARAMS,
  )
  const { result, status, error, run, reset } = useEnhancement()

  const isProcessing = status === 'processing'

  // A new or removed source image invalidates any previous result.
  useEffect(() => {
    reset()
  }, [image, reset])

  const handleRun = () => {
    if (!image || isProcessing) {
      return
    }
    void run(image.file, { method, params })
  }

  return (
    <section
      id="workbench"
      className={styles.section}
      aria-labelledby="workbench-title"
    >
      <div className="container">
        <SectionHeading
          id="workbench-title"
          eyebrow="Workbench"
          title="Run the pipeline."
          description="Pick a method, tune its parameters, and compare the result against your original. Processing happens locally in the Python API."
        />

        <div className={styles.layout}>
          <div className={styles.sidebar}>
            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h3>Source image</h3>
                <span className={styles.stepTag}>Step 01</span>
              </div>
              <ImageUploader
                image={image}
                error={uploadError}
                onSelect={selectFile}
                onClear={clear}
              />
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h3>Method</h3>
                <span className={styles.stepTag}>Step 02</span>
              </div>
              <MethodSelector value={method} onChange={setMethod} />
            </div>

            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h3>Parameters</h3>
                <span className={styles.stepTag}>Step 03</span>
              </div>
              <ParameterControls
                method={method}
                params={params}
                onChange={(patch) =>
                  setParams((current) => ({ ...current, ...patch }))
                }
              />
              <button
                type="button"
                className={styles.runButton}
                onClick={handleRun}
                disabled={!image || isProcessing}
              >
                {isProcessing ? 'Enhancing…' : 'Enhance image'}
              </button>
              {!image ? (
                <p className={styles.runHint}>
                  Upload an image to enable processing.
                </p>
              ) : null}
            </div>
          </div>

          <div
            className={styles.stage}
            aria-busy={isProcessing}
            aria-live="polite"
          >
            {status === 'error' && error ? (
              <p className={styles.errorBanner} role="alert">
                {error}
              </p>
            ) : null}

            {!image ? (
              <EmptyStage />
            ) : result && status === 'success' ? (
              <ResultStage result={result} />
            ) : (
              <OriginalStage
                url={image.url}
                filename={image.file.name}
                isProcessing={isProcessing}
                methodName={shortMethodName(method)}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
