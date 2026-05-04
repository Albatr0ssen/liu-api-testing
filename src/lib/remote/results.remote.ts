import { query } from '$app/server';
import { env } from '$env/dynamic/private';
import { error } from '@sveltejs/kit';
import * as v from 'valibot';

const ExamStatisticsSchema = v.array(
	v.object({
		courseCode: v.string(),
		moduleCode: v.string(),
		courseTitle: v.object({
			en: v.string(),
			sv: v.string()
		}),
		examtitle: v.object({
			en: v.string(),
			sv: v.string()
		}),
		grades: v.array(
			v.object({
				grade: v.string(),
				gradeOrder: v.number(),
				quantity: v.number()
			})
		),
		examinationDate: v.string()
	})
);

export type ExamStatistics = v.InferOutput<typeof ExamStatisticsSchema>;

const cache = new Map<string, ExamStatistics>();

const courseCode = 'tsrt07';
const moduleCode = 'DAT1';

export const getCourseResults = query(async () => {
	const cacheKey = `${courseCode}-${moduleCode}`;

	const cachedExamStatistics = cache.get(cacheKey);
	if (cachedExamStatistics != undefined) return cachedExamStatistics;

	const searchParams = new URLSearchParams();
	searchParams.append('courseCode', courseCode);
	searchParams.append('moduleCode', moduleCode);

	const response = await fetch(
		`https://api.liu.se/education/ExamStatistics?${searchParams.toString()}`,
		{
			method: 'GET',
			headers: {
				'LiU-Operation-Id': '1',
				'Cache-Control': 'no-cache',
				'LiU-Api-Version': 'v1',
				'Ocp-Apim-Subscription-Key': env.SUBSCRIPTION_KEY
			}
		}
	);

	if (response.status != 200) error(response.status, `liu api: ${response.statusText}`);

	const result = v.safeParse(ExamStatisticsSchema, await response.json());

	if (!result.success) {
		console.log(result.issues);
		error(500, `Unexpected liu api data`);
	}

	const examStatistics: ExamStatistics = result.output;
	cache.set(cacheKey, examStatistics);

	return examStatistics;
});
