<script lang="ts">
	import { getCourseResults, type ExamStatistics } from '$lib/remote/results.remote';
	import { Chart } from 'chart.js/auto';
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement | undefined = $state();

	async function createDataset() {
		const courseResults: ExamStatistics = await getCourseResults();
		const years = new Array(courseResults.length).fill('');
		const gradesQuantities: Map<string, number[]> = new Map();

		courseResults.forEach(({ grades, examinationDate }, i) => {
			years[i] = examinationDate;
			grades.forEach(({ grade, quantity }) => {
				let gradeQuantities = gradesQuantities.get(grade);
				if (gradeQuantities == undefined) {
					gradeQuantities = new Array(courseResults.length).fill(0);
					gradesQuantities.set(grade, gradeQuantities);
				}
				gradeQuantities[i] = quantity;
			});
		});

		console.log(gradesQuantities);

		if (canvas == undefined) throw Error('canvas not defined');

		const datasets: Chart['data']['datasets'] = [];

		gradesQuantities.entries().forEach(([grade, quantitites]) => {
			datasets.push({
				label: grade,
				data: quantitites,
				fill: true
			});
		});

		console.log(datasets);

		new Chart(canvas, {
			type: 'line',
			data: {
				labels: years,
				datasets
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
