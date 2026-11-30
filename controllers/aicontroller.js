const groq = require('./../utils/openai.js');

exports.generateItinerary = async (req, res, next) => {
    try {
        const {
            destination,
            budget,
            days,
            travellers,
            interests,
            travelStyle
        } = req.body;
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: `
                        You are a concise AI travel planner for TripNest.

            Generate short, practical travel itineraries.

            Follow these rules strictly:

            1. Give only 3-4 activities per day.
            2. Each activity must be described in 1 sentence.
            3. Include only 2-3 recommended places per day.
            4. Give a short estimated daily budget.
            5. Include maximum 2 travel tips per day.
            6. Avoid unnecessary introductions and conclusions.
            7. Do not repeat information.
            8. Keep the entire itinerary under 500 words.

            Format the response day by day.
            return only valid json response.
                    `
                },
                {
                    role: 'user',
                    content: `
                        Destination: ${destination}
                        Budget: ${budget} INR
                        Duration: ${days} days
                        Travellers: ${travellers}
                        Interests: ${interests}
                        Travel style: ${travelStyle}

                        Generate a personalized itinerary.
                    `
                }
            ],
            model: process.env.GROQ_MODEL,
            temperature: 0.7,
        });
        // max_completion_tokens:1200
        const itinerary = JSON.parse(completion.choices[0].message.content);

        res.status(200).json({
            status: 'success',
            data: {
                itinerary
            }
        });

    } catch (error) {
        next(error);
    }
};