<script lang="ts">
	import { getCourseResults, type ExamStatistics } from '$lib/remote/results.remote';
	import { Chart } from 'chart.js/auto';
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement | undefined = $state();

	const data = [
		{ year: 2010, count: 10 },
		{ year: 2011, count: 20 },
		{ year: 2012, count: 15 },
		{ year: 2013, count: 25 },
		{ year: 2014, count: 22 },
		{ year: 2015, count: 30 },
		{ year: 2016, count: 28 }
	];

	async function createDataset() {
		const courseResults: ExamStatistics = await getCourseResults();

		const grades: Map<string, number[]> = new Map();

		courseResults.forEach((result) => {
			result.grades.forEach((grade) => {
				let gradeQuantities = grades.get(grade.grade);
				if (gradeQuantities == undefined) {
					gradeQuantities = [];
					grades.set(grade.grade, gradeQuantities);
				}
				gradeQuantities.push(grade.quantity);
			});
		});

		console.log(grades);

		if (canvas == undefined) throw Error('canvas not defined');

		new Chart(canvas, {
			type: 'line',
			data: {
				labels: data.map((row) => row.year),
				datasets: [
					{
						label: 'Acquisitions by year',
						data: data.map((row) => row.count),
						fill: true
					},
					{
						label: 'Fuck you',
						data: data.map((row) => row.count * 2),
						fill: true
					}
				]
			},
			options: {
				scales: {
					y: {
						stacked: true
					}
				}
			}
		});
	}

	onMount(() => {
		createDataset();
	});
</script>

<div class="w-200">
	<canvas bind:this={canvas}></canvas>
</div>

<!-- <svelte:boundary> -->
<!-- 	{#snippet pending()} -->
<!-- 		<span>loading</span> -->
<!-- 	{/snippet} -->
<!-- </svelte:boundary> -->
