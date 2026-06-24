const { processGraphData } = require('../services/treeService');

function processGraph(req, res, next) {
  try {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: "Missing or invalid field 'data' (must be an array of strings)" });
    }

    const result = processGraphData(data);

    // Fetch env values
    const userId = "ravjotkaur_ddmmyyyy";
    const emailId = process.env.EMAIL_ID || "ravjot1420.be23@chitkarauniveristy.edu.in";
    const rollNumber = process.env.ROLL_NUMBER || "2311981420";


    res.json({
      user_id: userId,
      email_id: emailId,
      college_roll_number: rollNumber,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { processGraph };
