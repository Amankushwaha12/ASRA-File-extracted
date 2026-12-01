try {
	require(`${process.env.CENTRAL_APP_PATH}/src/renderer.js`);

	let failOver = document.getElementById("failover");

	failOver && failOver.parentNode.removeChild(failOver);
}
catch (e) {
	document.getElementById("failover").innerText = "Central failed to initialize, this is probably an internal error." +
		e.toString();

	throw e;
}