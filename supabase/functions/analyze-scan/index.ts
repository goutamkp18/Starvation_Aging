import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Generate recommendations based on score
const getRecommendations = (score: number, category: string): string[] => {
  if (category === 'Low') {
    return [
      'Continue maintaining good oral hygiene habits',
      'Brush teeth twice daily with fluoride toothpaste',
      'Visit your dentist for regular check-ups every 6 months',
      'Maintain a balanced diet rich in fruits and vegetables',
      'Stay hydrated by drinking adequate water daily'
    ];
  } else if (category === 'Moderate') {
    return [
      'Consider reducing or eliminating tobacco and alcohol use',
      'Schedule a dental examination within the next month',
      'Improve oral hygiene routine - brush and floss daily',
      'Monitor any mouth sores or changes closely',
      'Increase consumption of antioxidant-rich foods',
      'Avoid very hot beverages and extremely spicy foods'
    ];
  } else {
    return [
      '⚠️ IMPORTANT: Consult a healthcare professional immediately',
      'Schedule an appointment with an oral specialist or ENT doctor',
      'Stop all tobacco and alcohol consumption immediately',
      'Document any changes in your mouth with photos',
      'Do not ignore persistent sores, patches, or lumps',
      'Consider getting a professional oral cancer screening',
      'Seek support for lifestyle changes if needed'
    ];
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageUrl, questionnaireId, questionnaireScore } = await req.json();
    
    console.log('Analyzing scan with:', { imageUrl, questionnaireId, questionnaireScore });

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get auth user
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) {
      throw new Error('Unauthorized');
    }

    // Download image from Supabase storage
    const imagePathMatch = imageUrl.match(/scan-images\/(.+)$/);
    if (!imagePathMatch) {
      throw new Error('Invalid image URL');
    }

    const imagePath = imagePathMatch[1];
    const { data: imageData, error: downloadError } = await supabaseClient.storage
      .from('scan-images')
      .download(imagePath);

    if (downloadError) {
      console.error('Storage download error:', downloadError);
      throw new Error('Failed to download image');
    }

    // Convert blob to base64 (chunked to avoid stack overflow)
    const arrayBuffer = await imageData.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < uint8Array.length; i += chunkSize) {
      const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
      binary += String.fromCharCode.apply(null, Array.from(chunk));
    }
    const base64Image = btoa(binary);

    // Call Roboflow API
    const ROBOFLOW_API_KEY = Deno.env.get('ROBOFLOW_API_KEY');
    if (!ROBOFLOW_API_KEY) {
      throw new Error('ROBOFLOW_API_KEY not configured');
    }

    const roboflowUrl = `https://detect.roboflow.com/oral-fgjvl/1?api_key=${ROBOFLOW_API_KEY}`;
    
    console.log('Calling Roboflow API...');
    
    const roboflowResponse = await fetch(roboflowUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: base64Image
    });

    if (!roboflowResponse.ok) {
      const errorText = await roboflowResponse.text();
      console.error('Roboflow API error:', roboflowResponse.status, errorText);
      throw new Error(`Roboflow API error: ${roboflowResponse.status}`);
    }

    const roboflowData = await roboflowResponse.json();
    console.log('Roboflow response:', roboflowData);

    // Extract prediction with validation
    const predictions = roboflowData.predictions || [];
    
    // VALIDATION: Check if predictions exist
    if (predictions.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_IMAGE',
          message: 'Invalid image detected. Please upload a clear oral cavity image. The system could not identify the mouth region properly.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const topPrediction = predictions[0];
    const confidence = topPrediction.confidence || 0;
    
    // VALIDATION: Check confidence threshold (25%)
    if (confidence < 0.25) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'LOW_CONFIDENCE',
          message: `Invalid image detected (confidence: ${Math.round(confidence * 100)}%). Please upload a clear oral cavity image. The system could not identify the mouth region properly.`
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let aiPrediction = topPrediction.class || 'Non-Cancer';
    let imageConfidence = Math.round(confidence * 100);
    
    // Calculate image-based risk score
    const isCancer = aiPrediction.toUpperCase().includes('CANCER') && !aiPrediction.toUpperCase().includes('NON');
    const imageRiskScore = isCancer ? imageConfidence : (100 - imageConfidence);

    console.log('Prediction analysis:', { aiPrediction, imageConfidence, imageRiskScore });

    // Calculate final risk score: 70% image + 30% lifestyle (weighted model)
    const finalRiskScore = (imageRiskScore * 0.7) + (questionnaireScore * 0.3);
    
    // Determine risk category
    let riskCategory = 'Low';
    if (finalRiskScore >= 67) {
      riskCategory = 'High';
    } else if (finalRiskScore >= 34) {
      riskCategory = 'Moderate';
    }

    // Generate recommendations
    const recommendations = getRecommendations(finalRiskScore, riskCategory);

    // Save to database
    const { data: scanResult, error: dbError } = await supabaseClient
      .from('scan_results')
      .insert({
        user_id: user.id,
        questionnaire_response_id: questionnaireId,
        image_url: imageUrl,
        ai_prediction: aiPrediction,
        image_confidence: imageConfidence,
        questionnaire_score: questionnaireScore,
        final_risk_score: Math.round(finalRiskScore),
        roboflow_response: roboflowData
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      throw new Error('Failed to save scan result');
    }

    console.log('Scan saved successfully:', scanResult.id);

    return new Response(
      JSON.stringify({
        success: true,
        result: {
          ...scanResult,
          risk_category: riskCategory,
          recommendations,
          breakdown: {
            lifestyle: questionnaireScore,
            image: imageRiskScore
          }
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-scan:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
