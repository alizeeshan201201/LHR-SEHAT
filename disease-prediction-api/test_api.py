import json
import unittest
from app import create_app

class TestDiseasePredictionAPI(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()

    def test_index_endpoint(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data['name'], 'Disease Prediction API')
        self.assertIn('endpoints', data)

    def test_index_html_endpoint(self):
        response = self.client.get('/', headers={'Accept': 'text/html'})
        self.assertEqual(response.status_code, 200)
        self.assertIn(b'<!DOCTYPE html>', response.data)
        self.assertIn(b'Disease Predictor Developer Portal', response.data)

    def test_favicon_endpoint(self):
        response = self.client.get('/favicon.ico')
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.data, b'')

    def test_health_endpoint(self):
        response = self.client.get('/health')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data['status'], 'ok')
        self.assertIn('Disease prediction API is running', data['message'])

    def test_symptoms_endpoint(self):
        response = self.client.get('/symptoms')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('count', data)
        self.assertIn('symptoms', data)
        self.assertIsInstance(data['symptoms'], list)
        self.assertEqual(len(data['symptoms']), data['count'])

    def test_metadata_endpoint(self):
        response = self.client.get('/metadata')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIsInstance(data, dict)
        self.assertIn('mode', data)

    def test_predict_success(self):
        payload = {
            "symptoms": ["cough", "headache", "fever"],
            "top_k": 3
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertFalse(data['emergency'])
        self.assertIn('predictions', data)
        self.assertIsInstance(data['predictions'], list)
        self.assertLessEqual(len(data['predictions']), 3)
        self.assertIn('matched_symptoms', data)
        self.assertIn('unknown_symptoms', data)
        self.assertIn('warning', data)
        self.assertIn('disclaimer', data)

    def test_predict_empty_symptoms(self):
        payload = {
            "symptoms": []
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data['error'], 'Symptoms list cannot be empty.')

    def test_predict_missing_symptoms(self):
        payload = {
            "top_k": 5
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data['error'], 'Missing required field: symptoms.')

    def test_predict_symptoms_not_list(self):
        payload = {
            "symptoms": "cough"
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data['error'], 'Symptoms must be a list.')

    def test_predict_invalid_json(self):
        response = self.client.post('/predict',
                                    data="invalid-json",
                                    content_type='application/json')
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data['error'], 'Invalid JSON body.')

    def test_predict_emergency_trigger(self):
        # We need a symptom that matches red_flag_symptoms.json.
        # Let's see what is inside red_flag_symptoms.json to be sure.
        # But we will use "chest_pain" and "difficulty_breathing" which are standard red flags.
        payload = {
            "symptoms": ["chest_pain"]
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['emergency'])
        self.assertIn('matched_red_flags', data)
        self.assertIn('message', data)

    def test_predict_all_unknown(self):
        payload = {
            "symptoms": ["super_fake_symptom_123"]
        }
        response = self.client.post('/predict',
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertFalse(data['emergency'])
        self.assertEqual(data['predictions'], [])
        self.assertEqual(data['matched_symptoms'], [])
        self.assertIn('super_fake_symptom_123', data['unknown_symptoms'])
        self.assertIn('No supported symptoms were detected', data['warning'])

if __name__ == '__main__':
    unittest.main()
