/**
 * LlamaParse PDF Parsing Utility
 * Communicates with LlamaCloud REST API to parse complex PDFs into structured Markdown.
 */

export async function parsePDFWithLlama(fileBuffer, fileName) {
  try {
    const apiKey = process.env.LLAMA_CLOUD_API_KEY;
    if (!apiKey) {
      throw new Error('LLAMA_CLOUD_API_KEY environment variable is not defined.');
    }

    // 1. Upload the file to trigger parse job
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: 'application/pdf' });
    formData.append('file', blob, fileName);
    formData.append('configuration', JSON.stringify({
      tier: 'agentic',
      result_type: 'markdown'
    }));

    console.log(`[LlamaParse] Submitting file ${fileName} for parsing...`);
    const uploadResponse = await fetch('https://api.cloud.llamaindex.ai/api/v2/parse/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      },
      body: formData
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      throw new Error(`LlamaParse Upload failed: ${uploadResponse.status} - ${errorText}`);
    }

    const uploadResult = await uploadResponse.json();
    const jobId = uploadResult.id;
    console.log(`[LlamaParse] Job created successfully. Job ID: ${jobId}`);

    // 2. Poll for job completion
    let status = 'PENDING';
    let result = null;
    const maxPolls = 30; // 30 attempts (2.5 minutes max)
    
    for (let i = 0; i < maxPolls; i++) {
      console.log(`[LlamaParse] Polling job ${jobId} (Attempt ${i + 1}/${maxPolls})...`);
      await new Promise(resolve => setTimeout(resolve, 5000)); // wait 5 seconds

      const pollResponse = await fetch(`https://api.cloud.llamaindex.ai/api/v2/parse/${jobId}?expand=markdown`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      if (!pollResponse.ok) {
        throw new Error(`Polling failed: ${pollResponse.status}`);
      }

      const pollResult = await pollResponse.json();
      status = pollResult.job?.status || pollResult.status;

      if (status === 'SUCCESS') {
        result = pollResult.markdown || pollResult.job?.markdown;
        console.log(`[LlamaParse] Job ${jobId} completed successfully.`);
        break;
      } else if (status === 'ERROR') {
        throw new Error('LlamaParse job failed with error state.');
      }
    }

    if (status !== 'SUCCESS') {
      throw new Error('LlamaParse job timed out.');
    }

    return {
      success: true,
      markdown: result
    };
  } catch (error) {
    console.error('[LlamaParse] Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}
