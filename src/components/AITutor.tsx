import { useState } from "react";

const pendoTrack = (name: string, props?: Record<string, any>) => {
  if ((window as any).pendo) {
    (window as any).pendo.track(name, props);
  }
};

export default function AITutor() {

  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [loading,setLoading]=useState(false);

  async function askTutor(){

    if(!question) return;

    setLoading(true);

    pendoTrack("home_tutor_question_submitted", {
      questionText: question.substring(0, 100),
      questionLength: question.length,
    });

    try{

      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method:"POST",

          headers:{
            "Content-Type":"application/json",

            "Authorization":
            `Bearer YOUR_API_KEY`
          },

          body:JSON.stringify({

            model:"gpt-4o-mini",

            messages:[

              {
                role:"system",
                content:
                "You are an expert educational AI tutor for Biology, Space Science, Physics, Chemistry, Math and coding."
              },

              {
                role:"user",
                content:question
              }

            ]

          })
        }
      );

      const data=await response.json();
      const responseContent = data.choices[0].message.content;

      setAnswer(responseContent);

      pendoTrack("home_tutor_response_received", {
        questionText: question.substring(0, 100),
        responseLength: responseContent?.length ?? 0,
        model: "gpt-4o-mini",
      });

    }catch(err){

      setAnswer("Tutor unavailable.");
      pendoTrack("home_tutor_error", {
        questionText: question.substring(0, 100),
        errorMessage: err instanceof Error ? err.message.substring(0, 100) : "unknown",
      });

    }

    setLoading(false);

  }

  return (

    <div className="glass-card p-6">

      <h2 className="text-xl font-bold mb-4">
        AI Tutor Assistant
      </h2>

      <textarea
        value={question}
        onChange={(e)=>
          setQuestion(e.target.value)
        }
        placeholder="Ask any question..."
        className="w-full p-3 rounded-lg bg-black/30"
      />

      <button
        onClick={askTutor}
        className="mt-4 bg-emerald-500 px-4 py-2 rounded-lg"
      >
        Ask Tutor
      </button>

      {loading && (
        <p>Thinking...</p>
      )}

      {answer && (

        <div className="mt-6">

          <h3 className="font-bold">
            Answer:
          </h3>

          <p>{answer}</p>

        </div>

      )}

    </div>
  );
}