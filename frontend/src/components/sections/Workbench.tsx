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
import styles from './Workbench.module.css'

function shortMethodName(method: MethodId): string {
  return ENHANCEMENT_METHODS.find((item) => item.id === method)?.name ?? method
}

function EmptyStage() {
  return (
    <div className={styles.emptyStage}>
      <p>Upload an image to start.</p>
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
        <span>{methodName}</span>
        <span className={styles.stageFilename}>{filename}</span>
      </div>
      <div className={styles.imageWrap}>
        <img src={url} alt={`Original preview: ${filename}`} />
        {isProcessing ? (
          <div className={styles.processingOverlay} role="status" aria-live="polite">
            <span className={styles.spinner} aria-hidden="true" />
            <span>Enhancing…</span>
          </div>
        ) : null}
      </div>
      <p className={styles.stageFooter}>
        {isProcessing ? 'Working…' : 'Pick a method and press Enhance.'}
      </p>
    </div>
  )
}

function ResultStage({ result }: { result: EnhancementResult }) {
  const { original, enhanced, method } = result
  const methodName = shortMethodName(method.id)

  return (
    <div className={styles.stageFrame}>
      <div className={styles.stageHeader}>
        <span>{methodName}</span>
      </div>

      <div className={styles.resultLayout}>
        <div className={styles.compareWrap}>
          <ComparisonSlider
            originalSrc={original.image}
            enhancedSrc={enhanced.image}
            width={result.source.width}
            height={result.source.height}
          />
        </div>

        <div className={styles.resultSide}>
          <div className={styles.resultActions}>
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
            method={method.id}
          />
        </div>
      </div>

      <div className={styles.resultFooter}>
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
    <section id="workbench" className={styles.section} aria-label="Workbench">
      <div className="container">
        <div className={styles.controls}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Image</h3>
            <ImageUploader
              image={image}
              error={uploadError}
              onSelect={selectFile}
              onClear={clear}
            />
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Method</h3>
            <MethodSelector value={method} onChange={setMethod} />
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Parameters</h3>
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
    </section>
  )
}
