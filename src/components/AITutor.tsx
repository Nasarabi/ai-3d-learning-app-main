import { useState, useRef } from "react";

const AGENT_ID = "7RSBU0H9zldrhgb_S1tbwkTuia4";

export default function AITutor() {

  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [loading,setLoading]=useState(false);
  const conversationId = useRef(crypto.randomUUID());

  async function askTutor(){

    if(!question) return;

    setLoading(true);

    const promptMessageId = crypto.randomUUID();

    window.pendo.trackAgent("prompt", {
      agentId: AGENT_ID,
      conversationId: conversationId.current,
      messageId: promptMessageId,
      content: question,
      suggestedPrompt: false,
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

      window.pendo.trackAgent("agent_response", {
        agentId: AGENT_ID,
        conversationId: conversationId.current,
        messageId: crypto.randomUUID(),
        content: responseContent,
        modelUsed: "gpt-4o-mini",
      });

      setAnswer(responseContent);

    }catch(err){

      setAnswer("Tutor unavailable.");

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